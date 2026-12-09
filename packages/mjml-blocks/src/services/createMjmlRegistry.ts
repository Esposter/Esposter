import type { CreateMjmlRegistryOptions } from "#src/models/CreateMjmlRegistryOptions";
import type { MjmlRegistry } from "#src/models/MjmlRegistry";
import type { MjmlRichText } from "#src/models/MjmlRichText";

import { mjmlAccordionType } from "#src/models/components/mjAccordion";
import { mjmlAccordionElementType } from "#src/models/components/mjAccordionElement";
import { mjmlAccordionTitleType } from "#src/models/components/mjAccordionTitle";
import { mjmlButtonType } from "#src/models/components/mjButton";
import { mjmlCarouselType } from "#src/models/components/mjCarousel";
import { mjmlCarouselImageType } from "#src/models/components/mjCarouselImage";
import { mjmlDividerType } from "#src/models/components/mjDivider";
import { mjmlGroupType } from "#src/models/components/mjGroup";
import { mjmlImageType } from "#src/models/components/mjImage";
import { mjmlNavbarType } from "#src/models/components/mjNavbar";
import { mjmlNavbarLinkType } from "#src/models/components/mjNavbarLink";
import { mjmlRawType } from "#src/models/components/mjRaw";
import { mjmlSectionType } from "#src/models/components/mjSection";
import { mjmlSocialType } from "#src/models/components/mjSocial";
import { mjmlSocialElementType } from "#src/models/components/mjSocialElement";
import { mjmlSpacerType } from "#src/models/components/mjSpacer";
import { mjmlTableType } from "#src/models/components/mjTable";
import { mjmlWrapperType } from "#src/models/components/mjWrapper";
import { createMjmlAccordionTextType } from "#src/services/components/createMjmlAccordionTextType";
import { createMjmlTextType } from "#src/services/components/createMjmlTextType";
import { createMjmlColumnType } from "#src/services/components/mjColumn";
import { createMjmlHeroType } from "#src/services/components/mjHero";
import { MJML_BODY_CHILDREN } from "#src/services/constants";
import { createMjmlRootPropsSchema } from "#src/services/createMjmlRootPropsSchema";

// MJML's component set as block types, with the consumer's leaf types beside them.
// The body's children are the root's content.
// A column and a hero take the leaf types' names as their children beside MJML's own.
// So the leaves are named where the containers are built.
export const createMjmlRegistry = <TContent extends MjmlRichText, TContext = unknown>(
  options: CreateMjmlRegistryOptions<TContent, TContext>,
): MjmlRegistry<TContext> => {
  const leafTypeNames = options.leafTypes.map((leafType) => leafType.type);
  const types = [
    mjmlAccordionType,
    mjmlAccordionElementType,
    createMjmlAccordionTextType(options.richText),
    mjmlAccordionTitleType,
    mjmlButtonType,
    mjmlCarouselType,
    mjmlCarouselImageType,
    createMjmlColumnType(leafTypeNames),
    mjmlDividerType,
    mjmlGroupType,
    createMjmlHeroType(leafTypeNames),
    mjmlImageType,
    mjmlNavbarType,
    mjmlNavbarLinkType,
    mjmlRawType,
    mjmlSectionType,
    mjmlSocialType,
    mjmlSocialElementType,
    mjmlSpacerType,
    mjmlTableType,
    createMjmlTextType(options.richText),
    mjmlWrapperType,
    ...options.leafTypes,
  ];
  return {
    children: options.children,
    root: { content: MJML_BODY_CHILDREN, propsSchema: createMjmlRootPropsSchema(types) },
    types,
  };
};
