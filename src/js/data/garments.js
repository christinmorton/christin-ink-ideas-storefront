/**
 * Garment product data wired to API products.
 * Product IDs and variant maps come from CustomDesignProductSeeder.
 * Re-run the seeder if your database is reset.
 */

export const GARMENTS = {
  tshirt: {
    label: 'T-Shirt',
    price: 29.99,
    description: 'Unisex cotton tee, soft and comfortable.',
    productId: 15,
    variantMap: {
      'black-S': 121, 'black-M': 122, 'black-L': 123, 'black-XL': 124, 'black-2XL': 125, 'black-3XL': 126,
      'white-S': 127, 'white-M': 128, 'white-L': 129, 'white-XL': 130, 'white-2XL': 131, 'white-3XL': 132,
      'navy-S': 133, 'navy-M': 134, 'navy-L': 135, 'navy-XL': 136, 'navy-2XL': 137, 'navy-3XL': 138,
      'heather-gray-S': 139, 'heather-gray-M': 140, 'heather-gray-L': 141, 'heather-gray-XL': 142, 'heather-gray-2XL': 143, 'heather-gray-3XL': 144,
    },
    printArea: { top: 20, left: 20, width: 60, height: 45 },
    backPrintArea: { top: 18, left: 18, width: 64, height: 48 },
  },
  hoodie: {
    label: 'Hoodie',
    price: 44.99,
    description: 'Cozy pullover hoodie, fleece-lined.',
    productId: 16,
    variantMap: {
      'black-S': 145, 'black-M': 146, 'black-L': 147, 'black-XL': 148, 'black-2XL': 149, 'black-3XL': 150,
      'white-S': 151, 'white-M': 152, 'white-L': 153, 'white-XL': 154, 'white-2XL': 155, 'white-3XL': 156,
      'navy-S': 157, 'navy-M': 158, 'navy-L': 159, 'navy-XL': 160, 'navy-2XL': 161, 'navy-3XL': 162,
      'heather-gray-S': 163, 'heather-gray-M': 164, 'heather-gray-L': 165, 'heather-gray-XL': 166, 'heather-gray-2XL': 167, 'heather-gray-3XL': 168,
    },
    printArea: { top: 25, left: 22, width: 56, height: 40 },
    backPrintArea: { top: 20, left: 20, width: 60, height: 44 },
  },
  sweatshirt: {
    label: 'Sweatshirt',
    price: 39.99,
    description: 'Classic crewneck sweatshirt.',
    productId: 17,
    variantMap: {
      'black-S': 169, 'black-M': 170, 'black-L': 171, 'black-XL': 172, 'black-2XL': 173, 'black-3XL': 174,
      'white-S': 175, 'white-M': 176, 'white-L': 177, 'white-XL': 178, 'white-2XL': 179, 'white-3XL': 180,
      'navy-S': 181, 'navy-M': 182, 'navy-L': 183, 'navy-XL': 184, 'navy-2XL': 185, 'navy-3XL': 186,
      'heather-gray-S': 187, 'heather-gray-M': 188, 'heather-gray-L': 189, 'heather-gray-XL': 190, 'heather-gray-2XL': 191, 'heather-gray-3XL': 192,
    },
    printArea: { top: 22, left: 20, width: 60, height: 42 },
    backPrintArea: { top: 18, left: 18, width: 64, height: 46 },
  },
};

export const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

export const COLORS = [
  { name: 'Black',        value: 'black',        hex: '#222222' },
  { name: 'White',        value: 'white',        hex: '#FFFFFF' },
  { name: 'Navy',         value: 'navy',         hex: '#1B2A4A' },
  { name: 'Heather Gray', value: 'heather-gray', hex: '#B0B0B0' },
];

/**
 * Look up the variant ID for a garment + color + size combo.
 */
export function getVariantId(garmentType, color, size) {
  const garment = GARMENTS[garmentType];
  if (!garment) return null;
  return garment.variantMap[`${color}-${size}`] || null;
}
