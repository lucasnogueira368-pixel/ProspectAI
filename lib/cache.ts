import { supabase } from "./supabase";
import { ValidatedLead } from "./schemas";

export async function saveSearch(params: {
  icp: string;
  service: string;
  state: string;
  city: string;
  leads: ValidatedLead[];
}) {
  const { data: search, error: searchError } = await supabase
    .from("searches")
    .insert({ icp: params.icp, service: params.service, state: params.state, city: params.city })
    .select("id")
    .single();

  if (searchError || !search) {
    console.error("Failed to save search:", searchError);
    return null;
  }

  const leadsToInsert = params.leads.map((lead) => ({
    search_id: search.id,
    external_id: lead.id,
    name: lead.name,
    address: lead.address,
    city: lead.city,
    state: lead.state,
    rating: lead.rating,
    user_rating_count: lead.userRatingCount,
    primary_type: lead.primaryType,
    national_phone_number: lead.nationalPhoneNumber ?? null,
    website_uri: lead.websiteUri ?? null,
    google_maps_uri: lead.googleMapsUri ?? null,
    digital_pain_score: lead.digitalPainScore,
    ai_summary: lead.aiSummary,
  }));

  const { error: leadsError } = await supabase.from("leads").insert(leadsToInsert);

  if (leadsError) {
    console.error("Failed to save leads:", leadsError);
  }

  return search.id;
}

export async function getCachedReport(leadName: string, service: string): Promise<string | null> {
  const { data } = await supabase
    .from("reports")
    .select("report_markdown, leads!inner(name)")
    .eq("leads.name", leadName)
    .eq("service", service)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data?.report_markdown ?? null;
}

export async function saveReport(leadName: string, service: string, reportMarkdown: string) {
  // Find lead by name
  const { data: lead } = await supabase
    .from("leads")
    .select("id")
    .eq("name", leadName)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!lead) {
    console.error("Lead not found for report caching:", leadName);
    return;
  }

  const { error } = await supabase
    .from("reports")
    .insert({ lead_id: lead.id, service, report_markdown: reportMarkdown });

  if (error) {
    console.error("Failed to save report:", error);
  }
}

export async function trackApiUsage(endpoint: string, ip: string, tokensEstimate: number) {
  await supabase
    .from("api_usage")
    .insert({ endpoint, ip_address: ip, tokens_estimate: tokensEstimate })
    .then(({ error }) => {
      if (error) console.error("Failed to track API usage:", error);
    });
}
