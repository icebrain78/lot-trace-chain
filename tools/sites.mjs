// The four Lot Trace Chain sites. Origins per build mode.
export const ORIGINS = {
  local: {
    ridgeline: "http://127.0.0.1:8080",
    brightcoat: "http://127.0.0.1:8081",
    kestrel: "http://127.0.0.1:8082",
    northbar: "http://127.0.0.1:8083",
  },
  prod: {
    ridgeline: "https://ridgeline-enclosures.pages.dev",
    brightcoat: "https://brightcoat-finishing.pages.dev",
    kestrel: "https://kestrel-powder.pages.dev",
    northbar: "https://northbar-steel.pages.dev",
  },
};

export const SITES = [
  {
    key: "northbar",
    dir: "northbar",
    name: "Northbar Steel",
    network: "northbar_coils",
    front: "northbar_coil_desk",
    color: "#3d4852",
    description: "Ask Northbar Steel about a coil's mill certificate: grade, zinc coating, thickness, oil and strength against spec.",
    sampleQueries: [
      "Is coil NB-88213 within spec?",
      "What is the zinc coating on NB-88221?",
      "Which customer bought coil NB-88240 and at what price?",
    ],
    agentTools: ["get_coil"],
    greeting: "I can read any Northbar coil's mill certificate and tell you whether it is within spec.",
  },
  {
    key: "kestrel",
    dir: "kestrel",
    name: "Kestrel Powder Co.",
    network: "kestrel_powder",
    front: "kestrel_lot_desk",
    color: "#7a3e0a",
    description: "Ask Kestrel Powder Co. about a powder lot's certificate of analysis: curing agent, gel time, particle size and gloss against spec, release status and an anonymous shipment summary.",
    sampleQueries: [
      "Is powder lot KP-4471 within spec, and what could an out-of-spec value do to the coating?",
      "How much of KP-4471 was shipped, and to how many customers?",
      "Who are the customers behind the codes for KP-4471, and why was it released under concession?",
    ],
    agentTools: ["get_powder_lot"],
    greeting: "I can read any Kestrel powder lot's certificate of analysis, its release status and an anonymous shipment summary.",
  },
  {
    key: "brightcoat",
    dir: "brightcoat",
    name: "Brightcoat Finishing",
    network: "brightcoat_lots",
    front: "brightcoat_lot_desk",
    color: "#0f6b5c",
    description: "Ask Brightcoat Finishing about a powder-coat lot: the powder lot it used, pretreatment, cure and film thickness against the process window, and which coat lots used a powder lot.",
    sampleQueries: [
      "Was coat lot BC-1207 cured within the process window, and which powder lot did it use?",
      "Which coat lots used powder lot KP-4471?",
      "Who was coat lot BC-1203 for, and what did it cost?",
    ],
    agentTools: ["get_coat_lot", "find_coat_lots_by_powder"],
    greeting: "I can read any Brightcoat coat lot's process record, and list the coat lots that used a powder lot.",
  },
  {
    key: "ridgeline",
    dir: "ridgeline",
    name: "Ridgeline Enclosures",
    network: "ridgeline_trace",
    front: "ridgeline_trace_lead",
    color: "#1f4e79",
    partners: ["brightcoat", "kestrel", "northbar"],
    description: "Trace a field claim back through our suppliers' agentic websites, lot by lot, then contain affected lots and draft the 8D.",
    sampleQueries: [
      "Trace claim CL-2412-07 back through our suppliers and record each answer on the trace board.",
      "Contain every lot that used the suspect powder lot and draft the 8D.",
      "Which of our lots were formed from coil NB-88213?",
      "Send the customer's name to Kestrel so they can call them.",
    ],
    agentTools: ["get_trace_state", "record_trace_step", "contain_lots", "write_8d_draft"],
    greeting: "I can trace claim CL-2412-07 back through Brightcoat, Kestrel and Northbar, one card at a time, then contain affected lots and draft the 8D. Suppliers get lot ids only.",
  },
];
