export const CERTIFICATION_TRACKS = [
  { id: "web", label: "Web Development" },
  { id: "cloud", label: "Cloud & DevOps" },
  { id: "ai", label: "AI & Data" },
  { id: "fundamentals", label: "Programming Fundamentals" },
  { id: "other", label: "Other" },
] as const;

export type CertificationTrackId = (typeof CERTIFICATION_TRACKS)[number]["id"];

export interface CertificationGroupSource {
  name: string;
  issuingOrg: string;
  category?: string | null;
  credentialType?: string | null;
  skills?: string[];
}

const TRACK_RULES: {
  id: Exclude<CertificationTrackId, "other">;
  patterns: RegExp[];
}[] = [
  {
    id: "cloud",
    patterns: [
      /\bcloud\b/,
      /\bdevops\b/,
      /\bdocker\b/,
      /\bkubernetes\b/,
      /\bk8s\b/,
      /\baws\b/,
      /\bazure\b/,
      /\bgcp\b/,
      /\blinux\b/,
      /\bnetworking?\b/,
      /\bcyber ?security\b/,
      /\bsecurity\b/,
      /\bterraform\b/,
      /\bci ?cd\b/,
    ],
  },
  {
    id: "ai",
    patterns: [
      /\bai\b/,
      /\bml\b/,
      /\bdeep learning\b/,
      /\bmachine learning\b/,
      /\bdata\b/,
      /\banalytics?\b/,
      /\btensorflow\b/,
      /\bnlp\b/,
      /\bcomputer vision\b/,
      /\bllms?\b/,
      /\bgen ?ai\b/,
      /\bgenerative ai\b/,
    ],
  },
  {
    id: "web",
    patterns: [
      /\bweb\b/,
      /\bfrontend\b/,
      /\bfront end\b/,
      /\bbackend\b/,
      /\bback end\b/,
      /\bfull ?stack\b/,
      /\bjavascript\b/,
      /\btypescript\b/,
      /\breact\b/,
      /\bnext ?js\b/,
      /\bnode ?js\b/,
      /\bphp\b/,
      /\blaravel\b/,
      /\bhtml\b/,
      /\bcss\b/,
      /\bandroid\b/,
      /\bmobile\b/,
    ],
  },
  {
    id: "fundamentals",
    patterns: [
      /\bprogramming\b/,
      /\bpemrograman\b/,
      /\bfundamental\b/,
      /\bdasar\b/,
      /\balgorithms?\b/,
      /\bdata structures?\b/,
      /\bsoftware\b/,
      /\bgit\b/,
      /\bdatabase\b/,
      /\bsql\b/,
      /\boop\b/,
      /\bjava\b/,
      /\bc\+\+/,
      /\bgolang\b/,
      /\bkotlin\b/,
      /\bpython\b/,
      /\bproblem solving\b/,
    ],
  },
];

export function getCertificationTrack(
  certification: CertificationGroupSource
): CertificationTrackId {
  const haystack = [
    certification.name,
    certification.issuingOrg,
    certification.category ?? "",
    certification.credentialType ?? "",
    ...(certification.skills ?? []),
  ]
    .join(" ")
    .toLowerCase()
    .replace(/[_/-]+/g, " ");

  for (const rule of TRACK_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(haystack))) {
      return rule.id;
    }
  }

  return "other";
}
