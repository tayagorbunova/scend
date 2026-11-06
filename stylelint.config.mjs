export default {
  extends: ["taya-dev-standards/stylelint"],
  overrides: [
    {
      files: ["**/styles/globals.css"],
      rules: {
        "scale-unlimited/declaration-strict-value": null,
      },
    },
  ],
};
