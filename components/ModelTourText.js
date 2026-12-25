import TextQrButton from '@/components/TextQrButton';
import { VIERA_BUILDERS_PAGE_SLUG, vieraBuilderPrice } from '@/lib/vieraBuilders';

// "Tour the model with Ryan" (2026-12-21, per Ryan, after a Pangea Park
// texter wanted to see a model and never followed through). The Model Home
// Tours card (ModelTourButton) sits far down these pages (about 30 phone
// screens on Pangea Park), so this puts one text button right under the
// intro. It opens a text to Ryan (a QR code on a computer, see
// TextQrButton), so the visitor books a time with him.
const MULTI_MODEL = {
  [VIERA_BUILDERS_PAGE_SLUG]: 'a Viera Builders model',
  aripeka: 'the Aripeka models',
  adelaide: 'the Adelaide models',
};

export function modelTourTarget(slug) {
  if (MULTI_MODEL[slug]) return MULTI_MODEL[slug];
  const c = vieraBuilderPrice(slug);
  return c?.model ? `the ${c.name} model` : null;
}

// inline (2026-12-25, per Ryan: the button between the title and the
// amenities "looks odd"): the same text-Ryan action as a link inside a line
// of text (the Adelaide/Aripeka intro, or the "X for sale" line).
export default function ModelTourText({ slug, inline = false, children = 'Tour the model with Ryan' }) {
  const target = modelTourTarget(slug);
  if (!target) return null;
  if (inline) {
    return (
      <TextQrButton place="model_tour" message={`Hi Ryan, I'd like to tour ${target}. When are you available?`} className="model-tour-inline">
        {children}
      </TextQrButton>
    );
  }
  return (
    <p className="model-tour-text">
      <TextQrButton
        place="model_tour"
        message={`Hi Ryan, I'd like to tour ${target}. When are you available?`}
        className="btn btn-outline model-tour-text__btn"
      >
        Tour the model with Ryan
      </TextQrButton>
    </p>
  );
}
