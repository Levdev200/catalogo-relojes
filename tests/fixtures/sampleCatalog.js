export const sampleCatalog = {
  schemaVersion: 1,
  updatedAt: '2026-12-03T20:00:00.000Z',
  products: [
    {
      id: '11111111-1111-4111-8111-111111111111',
      slug: 'aurora-ejemplo-clásico-au100',
      brand: 'Aurora Ejemplo',
      model: 'Clásico Nocturno',
      reference: 'AU-100',
      price: 450000,
      availability: 'available',
      description: 'Pieza ficticia de prueba con especificaciones completas.',
      specifications: {
        movement: 'Cuarzo',
        gender: 'Unisex',
        caseMaterial: 'Acero inoxidable',
        strapMaterial: 'Cuero sintético',
        color: 'Negro',
        caseDiameterMm: 40,
        waterResistance: '5 ATM',
        warranty: '12 meses'
      },
      images: [
        {
          id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          alt: 'Vista frontal Aurora Ejemplo',
          sizes: {
            card: '/images/watches/11111111-1111-4111-8111-111111111111/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa-480.webp',
            medium: '/images/watches/11111111-1111-4111-8111-111111111111/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa-960.webp',
            large: '/images/watches/11111111-1111-4111-8111-111111111111/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa-1440.webp'
          }
        },
        {
          id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          alt: 'Vista lateral Aurora Ejemplo',
          sizes: {
            card: '/images/watches/11111111-1111-4111-8111-111111111111/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb-480.webp',
            medium: '/images/watches/11111111-1111-4111-8111-111111111111/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb-960.webp',
            large: '/images/watches/11111111-1111-4111-8111-111111111111/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb-1440.webp'
          }
        }
      ],
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z'
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      slug: 'boreal-ejemplo-crono-br200',
      brand: 'Boreal Ejemplo',
      model: 'Crono Ónix',
      reference: 'BR-200',
      price: 780000,
      availability: 'out_of_stock',
      specifications: {
        movement: 'Automático',
        caseDiameterMm: 46
      },
      images: [
        {
          id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
          alt: 'Vista frontal Boreal Ejemplo',
          sizes: {
            card: '/images/watches/22222222-2222-4222-8222-222222222222/cccccccc-cccc-4ccc-8ccc-cccccccccccc-480.webp',
            medium: '/images/watches/22222222-2222-4222-8222-222222222222/cccccccc-cccc-4ccc-8ccc-cccccccccccc-960.webp',
            large: '/images/watches/22222222-2222-4222-8222-222222222222/cccccccc-cccc-4ccc-8ccc-cccccccccccc-1440.webp'
          }
        }
      ],
      createdAt: '2026-12-03T10:00:00.000Z',
      updatedAt: '2026-12-03T10:00:00.000Z'
    },
    {
      id: '33333333-3333-4333-8333-333333333333',
      slug: 'aurora-ejemplo-minimal-au300',
      brand: 'Aurora Ejemplo',
      model: 'Minimal Blanco',
      price: 320000,
      availability: 'available',
      specifications: {
        movement: 'Cuarzo',
        caseDiameterMm: 38
      },
      images: [
        {
          id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
          alt: 'Vista frontal Minimal Blanco',
          sizes: {
            card: '/images/watches/33333333-3333-4333-8333-333333333333/dddddddd-dddd-4ddd-8ddd-dddddddddddd-480.webp',
            medium: '/images/watches/33333333-3333-4333-8333-333333333333/dddddddd-dddd-4ddd-8ddd-dddddddddddd-960.webp',
            large: '/images/watches/33333333-3333-4333-8333-333333333333/dddddddd-dddd-4ddd-8ddd-dddddddddddd-1440.webp'
          }
        }
      ],
      createdAt: '2026-12-02T15:00:00.000Z',
      updatedAt: '2026-12-02T15:00:00.000Z'
    }
  ]
};
