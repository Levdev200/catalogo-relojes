import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, isWhatsAppConfigured, siteConfig } from '../config/site.js';

export function WhatsAppButton({ product }) {
  const configured = isWhatsAppConfigured(siteConfig.whatsappNumber);
  const url = buildWhatsAppUrl(product, siteConfig.whatsappNumber);
  const label =
    product?.availability === 'out_of_stock'
      ? 'Consultar disponibilidad bajo encargo por WhatsApp'
      : 'Consultar por WhatsApp';

  if (!configured || !url) {
    return (
      <div className="whatsapp-block">
        <button type="button" className="btn btn--primary whatsapp-btn" disabled>
          <MessageCircle size={18} aria-hidden="true" />
          <span>{label}</span>
        </button>
        <p className="whatsapp-notice" role="status">
          El contacto por WhatsApp aún no está configurado.
          {import.meta.env.DEV
            ? ' Configura whatsappNumber en src/config/site.js antes de publicar.'
            : ''}
        </p>
      </div>
    );
  }

  return (
    <div className="whatsapp-block">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn--primary whatsapp-btn"
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>{label}</span>
      </a>
    </div>
  );
}
