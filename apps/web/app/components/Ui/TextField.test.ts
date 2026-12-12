// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiForm from "#src/components/Ui/Form.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiTextField from "#src/components/Ui/TextField.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { UiTextFieldType } from "#src/models/ui/UiTextFieldType";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

describe("uiTextField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const message = "message";
    const mountForm = (rows?: number) => {
      const isValid = ref(true);
      const modelValue = ref("");
      const component = mountInHost(
        defineComponent(
          () => () =>
            h(
              UiForm,
              {
                isValid: isValid.value,
                "onUpdate:isValid": (value: boolean) => {
                  isValid.value = value;
                },
              },
              () =>
                h(UiTextField, {
                  label,
                  modelValue: modelValue.value,
                  "onUpdate:modelValue": (value: string) => {
                    modelValue.value = value;
                  },
                  rows,
                  rules: [(value: unknown) => value !== " " || message],
                }),
            ),
        ),
      );
      return { component, isValid };
    };

    test("is named by its visible label", () => {
      expect.hasAssertions();

      const { component } = mountForm();
      const control = component.get("input");

      expect(component.get(`label[for="${control.attributes("id")}"]`).text()).toBe(label);
    });

    test("exposes its control, which a completion attaches to", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { label, modelValue: "" } });

      // oxlint-disable-next-line selector-ban/no-restricted-syntax -- exception: the exposed control is the subject
      expect(component.findComponent(UiTextField).vm.element).toBe(component.get("input").element);
    });

    test("takes focus as it mounts when it is asked to, unless the reader is typing elsewhere", async () => {
      expect.hasAssertions();

      const typing = window.document.createElement("textarea");
      window.document.body.append(typing);
      typing.focus();
      mountInHost(UiTextField, { attachTo: window.document.body, props: { isAutofocus: true, label, modelValue: "" } });
      await flushPromises();

      expect(window.document.activeElement).toBe(typing);

      typing.remove();
      const component = mountInHost(UiTextField, {
        attachTo: window.document.body,
        props: { isAutofocus: true, label, modelValue: "" },
      });
      await flushPromises();

      expect(window.document.activeElement).toBe(component.get("input").element);
    });

    test("marks the control invalid with no message of its own, where a call site says so", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { isInvalid: true, label, modelValue: "" } });

      expect(component.get("input").attributes("aria-invalid")).toBe("true");
    });

    test("says it is required through aria-required, and draws its label's mark for sight alone", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { isRequired: true, label, modelValue: "" } });

      expect(component.get("input").attributes("aria-required")).toBe("true");
      expect(component.get("label").text()).toBe(`${label} *`);
    });

    test("draws a textarea of the rows it is given", () => {
      expect.hasAssertions();

      const { component } = mountForm(1);

      expect(component.get("textarea").attributes("rows")).toBe("1");
    });

    test("reports a failing rule as it is typed, on the field and to the form", async () => {
      expect.hasAssertions();

      const { component, isValid } = mountForm();
      const control = component.get("input");
      await control.setValue(" ");
      await flushPromises();

      expect(control.attributes("aria-invalid")).toBe("true");
      expect(component.get(`#${control.attributes("aria-errormessage")}`).text()).toBe(message);
      expect(isValid.value).toBe(false);

      await control.setValue("");
      await flushPromises();

      expect(control.attributes("aria-invalid")).toBeUndefined();
      expect(isValid.value).toBe(true);
    });

    test("is described by its hint, which gives way to a failing rule's message", async () => {
      expect.hasAssertions();

      const hint = "hint";
      const component = mountInHost(UiTextField, {
        attachTo: document.body,
        props: { hint, label, modelValue: "", rules: [(value: unknown) => value !== " " || message] },
      });
      await flushPromises();
      const control = component.get("input");

      expect(component.get(`#${control.attributes("aria-describedby")}`).text()).toBe(hint);

      await control.setValue(" ");
      await flushPromises();

      expect(component.text()).not.toContain(hint);
      expect(component.get(`#${control.attributes("aria-errormessage")}`).text()).toBe(message);
    });

    test("is described by the message a call site gives it, so the message is read with the control", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { error: message, label, modelValue: "" } });
      const control = component.get("input");

      expect(component.get(`#${control.attributes("aria-describedby")}`).text()).toBe(message);
    });

    test("counts what is typed against the most it takes", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { counter: 1, label, modelValue: " " } });

      expect(component.get("[text-muted]:not(label)").text()).toBe("1 / 1");
    });

    test("stops typing at its most characters, counted under it", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { label, maxlength: 1, modelValue: " " } });

      expect(component.get("input").attributes("maxlength")).toBe("1");
      expect(component.get("[text-muted]:not(label)").text()).toBe("1 / 1");
    });

    test("takes no input while disabled", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { isDisabled: true, label, modelValue: "" } });

      expect(component.get("input").attributes("disabled")).toBe("");
    });

    test("keeps a hidden label as its name beside its hint, and takes a number's type", () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, {
        props: { isLabelHidden: true, label, modelValue: "", placeholder: label, type: UiTextFieldType.Number },
      });
      const control = component.get("input");
      const labelElement = component.get("label");

      expect(labelElement.classes()).toContain("sr-only");
      expect(labelElement.attributes("for")).toBe(control.attributes("id"));
      expect(control.attributes("placeholder")).toBe(label);
      expect(control.attributes("type")).toBe("number");
    });

    test.each([
      [UiTextFieldType.Email, "email"],
      [UiTextFieldType.Tel, "tel"],
      [UiTextFieldType.Url, "url"],
    ])("takes the %s type, with the autofill of the same name", (type, autocomplete) => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, { props: { label, modelValue: "", type } });
      const control = component.get("input");

      expect(control.attributes("type")).toBe(type);
      expect(control.attributes("autocomplete")).toBe(autocomplete);
    });

    test("names a search by its label, and clears it from inside the field once it holds text", async () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, {
        props: {
          label,
          modelValue: " ",
          "onUpdate:modelValue": (value: string) => component.setProps({ modelValue: value }),
          type: UiTextFieldType.Search,
        },
      });
      const field = component.get<HTMLInputElement>("input");

      expect(field.attributes("placeholder")).toBe(label);
      expect(component.get(`label[for="${field.attributes("id")}"]`).text()).toBe(label);

      await component.get('[aria-label="Clear search"]').trigger("click");

      expect(field.element.value).toBe("");
      expect(component.find('[aria-label="Clear search"]').exists()).toBe(false);
    });

    test("clears a search on Escape", async () => {
      expect.hasAssertions();

      const component = mountInHost(UiTextField, {
        props: {
          label,
          modelValue: "a",
          "onUpdate:modelValue": (value: string) => component.setProps({ modelValue: value }),
          type: UiTextFieldType.Search,
        },
      });
      await component.get("input").trigger("keydown", { key: "Escape" });

      expect(component.get<HTMLInputElement>("input").element.value).toBe("");
    });
  });
});
