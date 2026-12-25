/**
 * Arquivos de marca. As imagens originais ficam na RAIZ do repositório
 * ("Logo ...png" e "Emblema ...png"); scripts/prepare-brand.mjs as copia para /public/brand a cada build.
 */
export const brand = {
  name: "Aquilae System",
  logo: "/brand/logo-fria.png", // logo completa (letras claras): use sobre fundo escuro
  logoLight: "/brand/logo-fria-claro.png", // mesma logo com letras escuras: use sobre fundo claro
  icon: "/brand/icone-frio.png", // emblema quadrado: favicon e ícone do celular
  emblem: "/brand/emblema-frio.png",
};
