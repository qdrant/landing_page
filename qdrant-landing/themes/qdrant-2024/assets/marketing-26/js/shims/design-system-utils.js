/**
 * A stand-in for the kit's @qdrant/design-system/lib/utils (cn joins Tailwind classes with tailwind-merge).
 * The kit modules marketing-26 imports only call it inside components it never renders.
 */
export const cn = (...classes) => classes.flat().filter(Boolean).join(' ');
