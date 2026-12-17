import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../src/app/router.jsx';
import { clearCatalogCache } from '../../src/services/catalogService.js';
import { WhatsAppButton } from '../../src/components/WhatsAppButton.jsx';
import { siteConfig } from '../../src/config/site.js';
import { sampleCatalog } from '../fixtures/sampleCatalog.js';

describe('Interfaz pública del catálogo', () => {
  beforeEach(() => {
    clearCatalogCache();
    vi.restoreAllMocks();
  });

  it('muestra los relojes ordenados y permite buscar y limpiar filtros', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => sampleCatalog
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText('Mostrando 3 relojes')).toBeInTheDocument();
    expect(screen.getByText('40 mm · Cuarzo')).toBeInTheDocument();
    expect(screen.getByText('46 mm · Automático')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Filtros/i }));
    expect(screen.queryByLabelText('Marca')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Movimiento')).toBeInTheDocument();
    expect(screen.getByLabelText('Tamaño de caja')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Movimiento'), { target: { value: 'Automático' } });
    expect(await screen.findByText('Mostrando 1 reloj')).toBeInTheDocument();
    expect(screen.getByText('Bajo encargo', { selector: 'span' })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Limpiar filtros' })[0]);
    expect(await screen.findByText('Mostrando 3 relojes')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    const searchInput = screen.getByLabelText('Buscar por marca o modelo');
    fireEvent.change(searchInput, { target: { value: 'Boreal' } });

    expect(await screen.findByText('Mostrando 1 reloj')).toBeInTheDocument();
    expect(screen.getByText('Bajo encargo')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'Boreal inexistente' } });
    expect(
      await screen.findByText('No encontramos relojes con esos criterios')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(await screen.findByText('Mostrando 3 relojes')).toBeInTheDocument();
  });

  it('abre el detalle de un reloj, muestra características y permite volver', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => sampleCatalog
    });

    render(
      <MemoryRouter initialEntries={['/reloj/aurora-ejemplo-clásico-au100']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Clásico Nocturno' })).toBeInTheDocument();
    expect(screen.getByText('Ref. AU-100')).toBeInTheDocument();
    expect(screen.getByText('Acero inoxidable')).toBeInTheDocument();
    expect(screen.getByText('40 mm')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/');
  });

  it('muestra error amigable si falla la carga del JSON', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No se pudo cargar el catálogo')).toBeInTheDocument();
    });
  });

  it('desactiva el botón de WhatsApp cuando falta configurar el número y lo habilita cuando es válido', () => {
    const original = siteConfig.whatsappNumber;
    try {
      siteConfig.whatsappNumber = 'CONFIGURAR_NUMERO_WHATSAPP';
      const { rerender } = render(<WhatsAppButton product={sampleCatalog.products[0]} />);
      expect(screen.getByRole('button', { name: /Consultar por WhatsApp/i })).toBeDisabled();

      siteConfig.whatsappNumber = '573001112233';
      rerender(<WhatsAppButton product={sampleCatalog.products[0]} />);
      const link = screen.getByRole('link', { name: /Consultar por WhatsApp/i });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.getAttribute('href')).toContain('https://wa.me/573001112233?text=');
    } finally {
      siteConfig.whatsappNumber = original;
    }
  });
});
