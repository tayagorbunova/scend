export default {
  extends: ["taya-dev-standards/stylelint"],
  overrides: [
    {
      files: ["**/styles/globals.css"],
      rules: {
        "declaration-property-value-allowed-list": null,
      },
    },
  ],
};
