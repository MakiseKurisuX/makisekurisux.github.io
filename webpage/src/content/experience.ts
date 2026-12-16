/* Verbatim site content, copied from CONTENT.md. Do not retype or edit by hand:
   `npm test` checks every string here against CONTENT.md. */

/** EXP-00 */
export const EXPERIENCE_HEADING = "Professional Journey";
export type Job = { id: string; role: string; company: string; duration: string; bullets: string[]; tech: string[] };
/** EXP-08, EXP-01..07, newest first. `tech` holds the names behind the old per-job logos (AMBIG: logos or text is a design call). */
export const JOBS: Job[] = [
  {
    "id": "EXP-08",
    "role": "Software Engineer Intern",
    "company": "Visa",
    "duration": "May 2026 – Jul. 2026",
    "bullets": [
      "Drove the datastore decision for a card-analytics platform, choosing MySQL over StarRocks (OLAP) for consistency across multiple data centers, offsetting slower analytics by pre-aggregating data in daily batches.",
      "Performed EDA on a 300-column dataset to map its schema, then built Java batch-ingestion pipelines to pre-aggregate it daily across 10+ markets, and authored reference docs for other engineers and analysts.",
      "Integrated an LLM module that auto-generates insights from card data, replacing analysts’ manual workflow and cutting time-to-insight from 20+ mins to under 1 min."
    ],
    "tech": []
  },
  {
    "id": "EXP-01",
    "role": "Software Engineer Intern",
    "company": "GovTech Singapore",
    "duration": "Jan. 2026 - Mar. 2026",
    "bullets": [
      "Engineered an application integrating Singpass OpenID Connect (OIDC) to automate user identity extraction.",
      "Traced authentication events and validated OIDC token exchanges using Datadog and Amazon CloudWatch."
    ],
    "tech": [
      "TypeScript",
      "Go",
      "AWS",
      "Terraform",
      "OAuth"
    ]
  },
  {
    "id": "EXP-02",
    "role": "Software Engineer Intern",
    "company": "GIC Pte. Ltd.",
    "duration": "May. 2025 - Dec. 2025",
    "bullets": [
      "Architected an autonomous agent platform using LangGraph and LangChain to power multi-step, multi-tool LLM research pipelines.",
      "Orchestrated Apache Airflow DAGs integrated with RAG pipelines and LLM APIs, automating portfolio analysis and report generation.",
      "Optimized RAG retrieval accuracy and output reliability by evaluating and implementing advanced chunking strategies and embedding models.",
      "Reduced workflow runtime by 75% by refactoring synchronous code into asynchronous Python, accelerating insight delivery for portfolio teams."
    ],
    "tech": [
      "Python",
      "Airflow",
      "LangChain",
      "Microsoft Azure",
      "AWS"
    ]
  },
  {
    "id": "EXP-03",
    "role": "Software Engineer Intern",
    "company": "Voltade",
    "duration": "Dec. 2024 – Jan. 2025",
    "bullets": [
      "Generated 1,500+ business leads by engineering a discovery engine utilizing Google Custom Search, LLM APIs, and RAG.",
      "Developed and deployed an internal search application to automate the categorization and retrieval of potential SME clients."
    ],
    "tech": [
      "Python",
      "Selenium",
      "Git",
      "Flask"
    ]
  },
  {
    "id": "EXP-04",
    "role": "Data Engineer",
    "company": "RAiD, Republic of Singapore Air Force",
    "duration": "May 2024 – Aug. 2024",
    "bullets": [
      "Developed a Pipeline for Data Transfer from Data Source to our Database.",
      "Labeled and performed data analysis to derive insights from the data.",
      "Delivered Data Insights to Superiors and made recommendations on how to better display data."
    ],
    "tech": [
      "Python",
      "PostgreSQL",
      "pandas",
      "Matplotlib"
    ]
  },
  {
    "id": "EXP-05",
    "role": "Innovation Support Assistant",
    "company": "RAiD, Republic of Singapore Air Force",
    "duration": "Jan. 2022 – Aug. 2023",
    "bullets": [
      "Developed Full-Stack Telegram Bot using TypeScript, React, Telegram API, and PostgreSQL.",
      "Developed a Telegram Bot using DialogFlow and JavaScript for FAQ purposes.",
      "Built a webpage using React & Material-UI for an internal innovation promotion campaign."
    ],
    "tech": [
      "React",
      "Node.js",
      "PostgreSQL",
      "Docker"
    ]
  },
  {
    "id": "EXP-06",
    "role": "Transformation Office Intern",
    "company": "NCS Group, Singtel",
    "duration": "Mar. 2021 – Jul. 2021",
    "bullets": [
      "Developed applications using OutSystems to improve internal workflow.",
      "Built pipelines using Microsoft Power Automate to automate workflows, cutting down standup actions by 15%.",
      "Communicated with higher-ups to propose workflow improvements."
    ],
    "tech": [
      "Python",
      "Docker"
    ]
  },
  {
    "id": "EXP-07",
    "role": "Fullstack Software Engineer Intern",
    "company": "Trustwave, Singtel",
    "duration": "Sep. 2020 – Feb. 2021",
    "bullets": [
      "Awarded Singtel Cyber Security Cadet Scholarship.",
      "Engineered efficient data pipelines using Apache Spark to optimize the processing of 10M+ records.",
      "Designed and implemented interactive data visualization dashboards using D3.js, React, and TypeScript to improve data accessibility.",
      "Developed complex GraphQL schemas to extract and aggregate data from ArangoDB and MongoDB."
    ],
    "tech": [
      "React",
      "Python",
      "TypeScript",
      "Node.js",
      "Git"
    ]
  }
];
