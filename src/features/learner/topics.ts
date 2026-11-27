export function topicTint(skill: string | null, title: string): string {
  const key = `${skill ?? ""} ${title}`.toLowerCase();

  if (key.includes("money")) return "bg-topic-numbers";
  if (key.includes("shape") || key.includes("symmetr")) return "bg-topic-shapes";
  if (key.includes("length") || key.includes("time") || key.includes("weight") || key.includes("capacity") || key.includes("area") || key.includes("volume") || key.includes("data") || key.includes("chance") || key.includes("decimal") || key.includes("ratio") || key.includes("prime")) return "bg-topic-fractions";
  if (key.includes("lcm") || key.includes("common multiple")) return "bg-topic-numbers";
  if (key.includes("hcf") || key.includes("common factor")) return "bg-topic-numbers";
  if (key.includes("add")) return "bg-topic-addition";
  if (key.includes("sub")) return "bg-topic-subtraction";
  if (key.includes("mult")) return "bg-topic-multiplication";
  if (key.includes("div") || key.includes("shar")) return "bg-topic-division";
  if (key.includes("compare") || key.includes("number")) return "bg-topic-numbers";
  if (key.includes("place") || key.includes("pattern") || key.includes("missing") || key.includes("frac")) return "bg-topic-fractions";
  if (key.includes("shape")) return "bg-topic-shapes";

  return "bg-purple-soft";
}

export function topicMark(title: string, skill?: string | null): string {
  const key = `${skill ?? ""} ${title}`.toLowerCase();
  if (key.includes("money")) return "₦";
  if (key.includes("time")) return "h";
  if (key.includes("weight")) return "kg";
  if (key.includes("capacity")) return "L";
  if (key.includes("length")) return "cm";
  if (key.includes("area") || key.includes("volume")) return "▭";
  if (key.includes("shape") || key.includes("symmetr")) return "△";
  if (key.includes("data") || key.includes("chance")) return "#";
  if (key.includes("prime")) return "P";
  if (key.includes("decimal")) return ".1";
  if (key.includes("ratio")) return ":";
  if (key.includes("lcm") || key.includes("common multiple")) return "LCM";
  if (key.includes("hcf") || key.includes("common factor")) return "HCF";
  if (key.includes("add")) return "+";
  if (key.includes("sub")) return "−";
  if (key.includes("mult")) return "×";
  if (key.includes("div") || key.includes("shar")) return "÷";
  if (key.includes("compare")) return ">";
  if (key.includes("place")) return "10";
  if (key.includes("pattern")) return "…";
  if (key.includes("missing")) return "?";
  if (key.includes("frac")) return "½";
  if (key.includes("shape")) return "△";
  return "123";
}
