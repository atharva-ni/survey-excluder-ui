# Classification pipeline (vendored)

These modules are copies from the model repository
[atharva-ni/survey-excluder-model](https://github.com/atharva-ni/survey-excluder-model), `src/`, commit `5658b50`
plus the changes of 29 September 2026 (the learned hybrid as the only model):

| File | Purpose |
|---|---|
| `text_utils.py` | Text cleaning, keyword and venue patterns |
| `inference.py` | Model loading and batched survey-probability inference (the fine-tuned DistilBERT) |
| `learned_hybrid.py` | The learned hybrid: features and the logistic regression over DistilBERT's output and metadata |
| `classifier.py` | Categorization rules (survey / non-paper / research) and h-index / i10-index |

The model folder must contain the fine-tuned DistilBERT (`model.safetensors`, `config.json`, tokenizer files,
`survey_config.json`) and the learned hybrid (`survey_combiner.joblib`). `hybrid_combiner.joblib` belongs to an
earlier version and is no longer used.

Keep them in sync with the model repository: after retraining or changing the rules there,
copy these four files and the model folder again, and update the commit above.
