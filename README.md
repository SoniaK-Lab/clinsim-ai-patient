# ClinSim AI

**AI-ready clinical simulation for medical education.**

ClinSim AI is an educational prototype for practicing clinical reasoning through structured virtual-patient cases. The first MVP focuses on a safe, explainable learning loop: gather information, choose an initial assessment, select a next step, and receive formative feedback.

> **Educational use only.** This prototype is not a medical device, diagnostic tool, or substitute for supervision, clinical guidelines, or professional judgment. Cases are fictional and must not be used to guide real patient care.

## MVP features

- Interactive virtual-patient case with staged information disclosure
- Structured clinical reasoning: history, differential, and next-step decision
- Immediate formative feedback with explanations
- Progress summary and resettable case flow
- Responsive, accessible interface; no API key or backend required

## Run locally

This is a static web app. Open `index.html` in a browser, or serve the project locally:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Project structure

```text
clinsim-ai/
├── index.html
├── src/
│   ├── main.js
│   └── styles.css
├── data/
│   └── cases.json
├── docs/
│   ├── product-roadmap.md
│   └── safety-and-assessment.md
└── LICENSE
```

## Learning workflow

1. Read the initial presentation.
2. Reveal relevant history and examination findings.
3. Choose the most likely working diagnosis.
4. Choose the most appropriate next learning step.
5. Review the rationale and learning points.

## Roadmap

See [docs/product-roadmap.md](docs/product-roadmap.md) for the staged plan and [docs/safety-and-assessment.md](docs/safety-and-assessment.md) for the educational safety model.

## Contributing

Please open an issue before making substantial changes. Contributions should include a clear learning objective, evidence-based references for clinical content, and educator review before use with learners.

## License

MIT. See [LICENSE](LICENSE).
