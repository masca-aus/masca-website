import { revalidatePath } from "next/cache.js";
import { APIError, type Access, type CollectionConfig, type Field } from "payload";
import {
  mayManageSharedContent,
  type ApprovedAccount,
} from "../features/access/workspacePolicy.ts";
import { CARE_PATHWAY_ICONS } from "../features/care/carePathwayIcons.ts";

const authenticated: Access = ({ req }) =>
  process.env.WORKSPACE_AUTH_ENABLED === "true"
    ? mayManageSharedContent(req.user as ApprovedAccount | null)
    : Boolean(req.user);

export const CarePathways: CollectionConfig = {
  slug: "care-pathways",
  labels: { singular: "Cares item", plural: "Cares" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "entryType", "parent"],
    description: "Categories on the Cares page, and the topics inside each one.",
    hideAPIURL: true,
    components: {
      // Cares → category tiles → topic tiles, instead of one flat table.
      edit: {
        beforeDocumentControls: ["/components/admin/DocumentBackLink#DocumentBackLink"],
        SaveButton: "/components/admin/cares/CaresEditor#CaresSaveControl",
      },
      views: {
        list: { Component: "/components/admin/cares/CaresBoard#CaresBoard" },
        edit: {
          default: { Component: "/components/admin/cares/CaresEditor#CaresEditorView" },
        },
      },
    },
  },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: "id",
  fields: ([
    {
      name: "caresWizardHeader",
      type: "ui",
      admin: { components: { Field: "/components/admin/cares/CaresEditor#CaresEditorHeader" }, disableListColumn: true, disableBulkEdit: true },
    },
    {
      name: "entryType",
      label: "Kind",
      type: "select",
      required: true,
      // The Cares board sets this from where "Add" was pressed, so editors never pick it.
      defaultValue: "parent",
      options: [
        { label: "Category", value: "parent" },
        { label: "Topic", value: "child" },
      ],
      admin: { hidden: true },
    },
    {
      name: "title",
      type: "text",
      required: true,
      maxLength: 90,
      admin: {
        condition: (_, siblingData) => siblingData.entryType === "parent" || siblingData.entryType === "child",
        description: "Shown on its tile on the Cares page.",
      },
    },
    {
      name: "header",
      label: "Header",
      type: "text",
      maxLength: 40,
      admin: {
        condition: (_, siblingData) => siblingData.entryType === "parent",
        placeholder: "START HERE",
        description: "Customize the small label above this category’s title on the Cares page. Leave blank to use the default label.",
      },
    },
    {
      name: "icon",
      label: "Icon",
      type: "select",
      options: CARE_PATHWAY_ICONS.map(({ label, value }) => ({ label, value })),
      admin: {
        condition: (_, siblingData) => siblingData.entryType === "parent",
        description: "The picture on this category’s card on the Cares page. Leave blank to choose one from the title.",
      },
    },
    {
      name: "shortDescription",
      type: "textarea",
      required: true,
      maxLength: 320,
      admin: {
        condition: (_, siblingData) => siblingData.entryType === "parent" || siblingData.entryType === "child",
        description: "A short description shown on the Cares page.",
      },
    },
    {
      name: "parent",
      label: "Category",
      type: "relationship",
      relationTo: "care-pathways",
      required: true,
      filterOptions: { entryType: { equals: "parent" } },
      admin: {
        condition: (_, siblingData) => siblingData.entryType === "child",
        description: "The category this topic sits under. Change it to move the topic.",
      },
    },
    {
      name: "subsections",
      label: "Tabs on this topic’s page",
      type: "array",
      interfaceName: "CarePathwaySubsection",
      labels: { singular: "Tab", plural: "Tabs" },
      admin: {
        condition: (_, siblingData) => siblingData.entryType === "child",
        description: "Each tab is a section on this topic’s own page, like the Healthcare page.",
      },
      fields: [
        { name: "title", type: "text", required: true, maxLength: 90 },
        { name: "shortDescription", label: "Short description", type: "textarea", maxLength: 500 },
        { name: "detail", label: "Details", type: "textarea", maxLength: 5000 },
        { name: "image", label: "Picture (optional)", type: "upload", relationTo: "media", displayPreview: true },
        {
          name: "links",
          label: "Additional links (optional)",
          type: "array",
          interfaceName: "CarePathwaySubsectionLink",
          labels: { singular: "Link", plural: "Links" },
          fields: [
            { name: "label", type: "text", required: true, maxLength: 90 },
            {
              name: "url",
              label: "Link URL",
              type: "text",
              required: true,
              validate: (value: unknown) => typeof value === "string" && (/^https:\/\//i.test(value.trim()) || /^\/(?!\/)/.test(value.trim())) ? true : "Use a page path or secure https:// link.",
            },
          ],
        },
      ],
    },
    {
      name: "caresWizardFooter",
      type: "ui",
      admin: { components: { Field: "/components/admin/cares/CaresEditor#CaresEditorFooter" }, disableListColumn: true, disableBulkEdit: true },
    },
  ] as Field[]).map((field) => {
    const name = "name" in field ? field.name : "";
    if (["title", "header", "icon", "shortDescription", "parent", "subsections"].includes(name)) {
      return { ...field, admin: { ...field.admin, className: "masca-cares-field" } } as Field;
    }
    return field;
  }),
  hooks: {
    beforeDelete: [async ({ id, req }) => {
      // Topics would otherwise lose their category and surface as categories.
      const topics = await req.payload.count({
        collection: "care-pathways",
        where: { parent: { equals: id } },
        overrideAccess: true,
        req,
      });
      if (topics.totalDocs) {
        throw new APIError(
          `This category still has ${topics.totalDocs} topic${topics.totalDocs === 1 ? "" : "s"}. Move or delete them first.`,
          400,
          undefined,
          true,
        );
      }
    }],
    beforeChange: [async ({ data, originalDoc, req }) => {
      // Two levels only: categories have no parent, topics sit under a category.
      const fail = (message: string) => new APIError(message, 400, undefined, true);
      const kind = "entryType" in data ? data.entryType : originalDoc?.entryType;
      if (kind !== "parent" && kind !== "child") throw fail("Add this from the Cares board as a category or a topic.");
      if (kind === "parent") {
        data.parent = null;
        return data;
      }
      const rawParent = "parent" in data ? data.parent : originalDoc?.parent;
      const parentId =
        typeof rawParent === "number"
          ? rawParent
          : rawParent && typeof rawParent === "object" && typeof rawParent.id === "number"
            ? rawParent.id
            : null;
      if (!parentId) throw fail("Choose the category this topic sits under.");
      const category = await req.payload.findByID({
        collection: "care-pathways",
        id: parentId,
        depth: 0,
        overrideAccess: true,
        disableErrors: true,
        req,
      });
      if (category?.entryType !== "parent") throw fail("Topics can only sit under a category.");
      if (originalDoc?.entryType === "parent") {
        const topics = await req.payload.count({
          collection: "care-pathways",
          where: { parent: { equals: originalDoc.id } },
          overrideAccess: true,
          req,
        });
        if (topics.totalDocs) throw fail("A category that has topics cannot become a topic.");
      }
      return data;
    }],
    afterChange: [({ doc }) => {
      try {
        revalidatePath("/care");
        // Topic addresses come from titles, so a rename can move any of them.
        revalidatePath("/care/[category]/[topic]", "page");
      } catch {
        // Payload scripts and migrations run outside a Next.js request.
      }
      return doc;
    }],
    afterDelete: [({ doc }) => {
      try {
        revalidatePath("/care");
        revalidatePath("/care/[category]/[topic]", "page");
      } catch {
        // Payload scripts and migrations run outside a Next.js request.
      }
      return doc;
    }],
  },
};
