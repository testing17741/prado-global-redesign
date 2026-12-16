import { useContent } from "./content";

export function useEcommerce() {
  const { content } = useContent();
  return content.settings?.ecommerceEnabled ?? true;
}
