import { fields } from "@keystatic/core";

export const pixelartIconDescription =
  "https://icon-sets.iconify.design/pixelarticons/?keyword=pixel";

const uploadsDirectory = "public/uploads";
const uploadsPublicPath = "/uploads/";

type UploadImageOptions = {
  label: string;
  directory?: string;
  publicPath?: string;
  description?: string;
};

const uploadImageOptions = ({
  label,
  directory = uploadsDirectory,
  publicPath = uploadsPublicPath,
  description,
}: UploadImageOptions) => ({
  label,
  directory,
  publicPath,
  description,
});

export const uploadImage = (options: UploadImageOptions) =>
  fields.image(uploadImageOptions(options));

export const requiredUploadImage = (options: UploadImageOptions) =>
  fields.image({
    ...uploadImageOptions(options),
    validation: { isRequired: true },
  });

export const titleSlugField = () =>
  fields.slug({
    name: {
      label: "Titolo",
      validation: { isRequired: true },
    },
  });
