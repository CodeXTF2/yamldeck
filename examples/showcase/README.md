# Showcase Runs

These examples exercise the small-agent workflow:

```text
YAML spec -> yamldeck CLI -> pptxgenjs theme/layout renderer -> PPTX
```

Run commands from the repository root:

```powershell
cd C:\Users\Admin\Desktop\AI\AI_workspace\yamldeck
```

## 1. Startup Seed Pitch

Theme: `executive`

```powershell
node js/cli.mjs validate examples/showcase/startup_pitch.yaml
node js/cli.mjs build examples/showcase/startup_pitch.yaml -o examples/showcase/outputs/startup_pitch.pptx
```

Input: [startup_pitch.yaml](startup_pitch.yaml)  
Output: [outputs/startup_pitch.pptx](outputs/startup_pitch.pptx)

## 2. Incident Postmortem

Theme: `clean`

```powershell
node js/cli.mjs validate examples/showcase/incident_postmortem.yaml
node js/cli.mjs build examples/showcase/incident_postmortem.yaml -o examples/showcase/outputs/incident_postmortem.pptx
```

Input: [incident_postmortem.yaml](incident_postmortem.yaml)  
Output: [outputs/incident_postmortem.pptx](outputs/incident_postmortem.pptx)

## 3. Classroom Mini Lesson

Theme: `clean`

```powershell
node js/cli.mjs validate examples/showcase/classroom_lesson.yaml
node js/cli.mjs build examples/showcase/classroom_lesson.yaml -o examples/showcase/outputs/classroom_lesson.pptx
```

Input: [classroom_lesson.yaml](classroom_lesson.yaml)  
Output: [outputs/classroom_lesson.pptx](outputs/classroom_lesson.pptx)

## 4. Community Event Plan

Theme: `playful`

```powershell
node js/cli.mjs validate examples/showcase/community_event.yaml
node js/cli.mjs build examples/showcase/community_event.yaml -o examples/showcase/outputs/community_event.pptx
```

Input: [community_event.yaml](community_event.yaml)  
Output: [outputs/community_event.pptx](outputs/community_event.pptx)

## 5. Market Update

Theme: `executive`

```powershell
node js/cli.mjs validate examples/showcase/market_update.yaml
node js/cli.mjs build examples/showcase/market_update.yaml -o examples/showcase/outputs/market_update.pptx
```

Input: [market_update.yaml](market_update.yaml)  
Output: [outputs/market_update.pptx](outputs/market_update.pptx)

## 6. Overflow Pagination

Theme: `clean`

This deliberately includes 6 metrics, 12 bullets, and 10 table rows. The core
engine auto-splits those arrays into continuation slides before rendering.

```powershell
node js/cli.mjs validate examples/showcase/overflow_pagination.yaml
node js/cli.mjs build examples/showcase/overflow_pagination.yaml -o examples/showcase/outputs/overflow_pagination.pptx
```

Input: [overflow_pagination.yaml](overflow_pagination.yaml)  
Output: [outputs/overflow_pagination.pptx](outputs/overflow_pagination.pptx)

## 7. Resource Embedding

Theme: `clean`

This demonstrates deck resources and theme resources. Both images are embedded
into the generated PPTX.

```powershell
node js/cli.mjs validate examples/showcase/resource_embedding.yaml
node js/cli.mjs build examples/showcase/resource_embedding.yaml -o examples/showcase/outputs/resource_embedding.pptx
```

Input: [resource_embedding.yaml](resource_embedding.yaml)  
Output: [outputs/resource_embedding.pptx](outputs/resource_embedding.pptx)

## 8. Table Object Rows

Theme: `clean`

This demonstrates that table rows may be arrays or objects keyed by column
names.

```powershell
node js/cli.mjs validate examples/showcase/table_object_rows.yaml
node js/cli.mjs build examples/showcase/table_object_rows.yaml -o examples/showcase/outputs/table_object_rows.pptx
```

Input: [table_object_rows.yaml](table_object_rows.yaml)  
Output: [outputs/table_object_rows.pptx](outputs/table_object_rows.pptx)

## 9. LLM Forgiving Inputs

Theme: `executive`

This demonstrates common small-model output shapes: flat chart keys,
array-style chart series, and 5 metrics that split into balanced continuation
slides.

```powershell
node js/cli.mjs validate examples/showcase/llm_forgiving_inputs.yaml
node js/cli.mjs build examples/showcase/llm_forgiving_inputs.yaml -o examples/showcase/outputs/llm_forgiving_inputs.pptx
```

Input: [llm_forgiving_inputs.yaml](llm_forgiving_inputs.yaml)  
Output: [outputs/llm_forgiving_inputs.pptx](outputs/llm_forgiving_inputs.pptx)

## Batch Smoke Test

```powershell
python -c "from pathlib import Path; from pptx import Presentation; [print(f'{p.name}: {len(Presentation(str(p)).slides)} slides') for p in sorted(Path('examples/showcase/outputs').glob('*.pptx'))]"
```
