import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { reportParamsSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/rate-limit";
import { getCachedReport, saveReport, trackApiUsage } from "@/lib/cache";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    const { allowed, retryAfterMs } = rateLimit(ip);
    if (!allowed) {
      return NextResponse.json(
        { error: "Muitas requisições. Tente novamente em breve." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
      );
    }

    const body = await request.json();
    const parsed = reportParamsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Campos inválidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { lead, service } = parsed.data;

    // Check cache first — avoid duplicate LLM calls
    const cached = await getCachedReport(lead.name, service);
    if (cached) {
      return NextResponse.json({ report: cached });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY não configurada no servidor" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const reportPrompt = `
      Você é um consultor de vendas B2B especialista em IA.
      O usuário está tentando vender o seguinte serviço: "${service}".

      Aqui estão os dados do lead (empresa):
      Nome: ${lead.name}
      Endereço: ${lead.address}
      Avaliação: ${lead.rating ?? "N/A"} (${lead.userRatingCount ?? 0} avaliações)
      Website: ${lead.websiteUri ? "Sim" : "Não"}
      Telefone: ${lead.nationalPhoneNumber ? "Sim" : "Não"}
      Tipos: ${lead.types?.join(", ") ?? "N/A"}

      Avaliações recentes:
      ${lead.reviews?.map((r) => `- ${r.rating} estrelas: "${r.text?.text}"`).join("\n") || "Nenhuma avaliação detalhada disponível."}

      Gere um relatório de oportunidade de vendas completo em formato Markdown (pt-BR).
      O relatório DEVE conter as seguintes seções (use headers h2 ##):

      ## Diagnóstico Digital
      (Analise o que está faltando ou fraco na presença online deles com base nos dados acima)

      ## Análise de Avaliações
      (Resumo do sentimento das avaliações e reclamações comuns, se houver)

      ## Por que esta empresa precisa de IA
      (Conecte as dores específicas deles com o serviço de IA oferecido pelo usuário)

      ## Abordagem de Vendas Sugerida
      (Como o usuário deve abordar este lead, o que dizer na primeira mensagem/ligação)

      ## Impacto Estimado
      (O que a IA poderia melhorar para eles em termos de negócios/faturamento/tempo)
    `;

    const reportResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: reportPrompt,
    });

    const reportText = reportResponse.text || "Relatório não gerado.";

    // Cache report + track usage (fire-and-forget)
    saveReport(lead.name, service, reportText).catch(() => {});
    trackApiUsage("/api/report", ip, reportText.length).catch(() => {});

    return NextResponse.json({ report: reportText });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno do servidor";
    console.error("Report API error:", err);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
