/** Label items are inventory records (product × pack format). Their content comes from the base product. */
export const baseSku = (sku: string) => sku.replace(/-(6P|12P)$/i, '');
