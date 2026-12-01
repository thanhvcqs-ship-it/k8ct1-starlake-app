export interface OverviewBlock {
  id: string
  title: string
  intro: string
  items: string[]
}

export const KEY_FIGURES: { label: string; value: string }[] = [
  { label: 'Residential units', value: '656' },
  { label: 'Towers', value: '4' },
  { label: 'Site area', value: '23,168 m²' },
  { label: 'Car parking lots', value: '675' },
]

export const OVERVIEW_BLOCKS: OverviewBlock[] = [
  {
    id: 'location',
    title: 'Location & Heritage',
    intro:
      'Fronting Vo Chi Cong Street in Starlake, Tay Ho Tay (Xuan Dinh, Hanoi), K8CT1 follows the success of Phase 1 K8HH1, which offered 284 limited residences. The project is developed by THT Development and constructed by Daewoo E&C.',
    items: [
      'Part of the 186.6-hectare Starlake master plan',
      'Master plan total investment of about 3.2 billion USD',
      'Master plan implementation period runs until 2062',
    ],
  },
  {
    id: 'connectivity',
    title: 'Strategic Connectivity & Ecosystem',
    intro:
      'Ring Roads 2, 2.5 and 3 and the Nhat Tan and Thang Long Bridges put Noi Bai Airport about 15 minutes away and the CBD about 10 minutes away. Metro Lines 2 and 10 add rail access.',
    items: [
      'Samsung R&D Center, IFC Hanoi and Shilla Monogram Hotel',
      'Parc Hanoi, Takashimaya and Westlake Square Hanoi',
      'Thiso Mall Tay Ho Tay and CJ Building',
      'The Dewey Schools',
    ],
  },
  {
    id: 'engineering',
    title: 'K8CT1 Scale & Engineering',
    intro:
      'A 23,168 m² site at 31.31% construction density, with four towers (K8A, K8B, K8C, K8D) above two basement levels and 23 ground floors. Each floor serves 8–10 units through five elevators.',
    items: [
      '656 residential units and 675 car parking lots',
      '2,071 motorcycle parking lots',
      'Korean-standard cast-in-place concrete walls',
      'Curtain wall-inspired facades',
      'Multi-stage central water filtration',
      'FACE THRU® facial recognition, Smart Home automation and smart parking',
    ],
  },
  {
    id: 'landscape',
    title: 'Landscape & Commercial Amenities',
    intro:
      'Landscape by Site Concepts International (SCI), organised around the "Infinite Loop" concept, with 55 commercial units (22 podium shophouses and 33 retail spaces).',
    items: [
      'Indoor and outdoor lap pools',
      'Gym & G.X, Yoga studio and Sauna',
      'Indoor Golf and Table Tennis',
      "Kids' Club, Study Room and Mom's Station",
      'Laundry Room and The Prime Lounge',
    ],
  },
]

export const AMENITY_DISCLAIMER =
  'Commercial amenities are owned and operated by the Seller. Images are for reference only and subject to the final design and approval.'
