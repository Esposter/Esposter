# Vize rule: no bare strings in templates

Enabling vize's `vue/no-bare-strings-in-template`, which flags every English literal written inline in a template and asks for each to come from a translation key.

It is a hundreds-of-hits rule, since every label, placeholder and empty state in the app is an inline literal. The rule has no fix short of a translation layer, because each hit would need a key and a message to put behind it, and the app has none.

## Why deferred

The app has no translation layer, so the rule's fix is the [internationalization page](../i18n/design.md) itself, which is deferred with its own revisit trigger. Naming the rule now would flag every literal and leave nothing to fix them with, and the probe's table records the same reason.

## Revisit when

The [internationalization page](../i18n/design.md) is revived, which its own trigger sets: a non-English audience exists and someone is committed to maintaining its translations. The rule is then named in the same change that adds the translation layer, after the literals it flags are keyed.
