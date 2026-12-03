import { DocumentManager } from '../../components/documents/DocumentManager';
import { useStore, type Brand } from '../../app/store';

/** Official brand documents for the selected brand: upload, view, download, replace, remove. */
export function BrandDocuments({ brand }: { brand: Brand }) {
  const { saveBrand } = useStore();
  return (
    <DocumentManager
      owner={brand.name}
      ownerNoun="brand"
      docs={brand.documents}
      onChange={(documents) => saveBrand({ ...brand, documents })}
      title="Brand Documents"
      sub="Brand guidelines, identity guides, standards and other approved documents"
      emptyTitle="No brand documents yet."
      emptyText="Upload your brand guidelines and other approved documents to keep your brand information organized."
    />
  );
}
