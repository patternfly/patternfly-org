---
id: Menu toggle
section: components
subsection: menus
---

import { Checkbox, List, ListItem } from '@patternfly/react-core';
import { Link } from '@patternfly/documentation-framework/components/link/link.jsx';

## Accessibility

To implement an accessible PatternFly **menu toggle** component:
- Due to the composable nature of the menu and menu toggle components, keyboard interaction will need to be added manually between the menu toggle and the menu. See the [custom menus demos](/components/menus/custom-menus) to see how this is done.
- When adding an action to the menu toggle, an `aria-label` will need to be added to the `MenuToggleAction` or the `MenuToggleCheckbox` to communicate to users what this action will do.
- When the content of the menu toggle is expected to change, such as in a select where the selected option becomes the toggle text, also provide a static label that describes the purpose of the toggle.
- When the menu toggle has a danger status, add `aria-invalid="true"` to it.
- When the menu toggle contains a text input for a typeahead, add `aria-autocomplete="list"` to the input.
- When adding any additional elements to the menu toggle, remember to follow that element's specific considerations. For example, if you are adding an avatar to the menu toggle, you will need to provide an `alt` attribute with a description of the image.


## Testing

At a minimum, a menu toggle component should meet the following criteria:

<List isPlain>
  <ListItem>
    <Checkbox id="menutoggle-a11y-checkbox-1" label={<span>Users should be able to use keyboard navigation to activate the menu toggle with <kbd>Enter</kbd> or <kbd>Space</kbd> to enter a menu.</span>} description={<span><kbd>Tab</kbd> navigates to the menu and <kbd>Shift</kbd> + <kbd>Tab</kbd> navigates to the previous focusable element. Refer to our <Link href="/components/menus/menu/accessibility">menu accessibility documentation</Link> for more implementation details when using these components together. </span>}/>
  </ListItem>
  <ListItem>
    <Checkbox id="menutoggle-a11y-checkbox-2" label={<span>If there is not text within the menu toggle, such as a kebab menu toggle, an <code className="ws-code">aria-label</code> is used on the <code className="ws-code">MenuToggle</code>.</span>} description="This will communicate what the menu toggle is to users of assistive technologies when navigating through a page or a screen reader's rotor menu." />
  </ListItem>
  <ListItem>
    <Checkbox id="menutoggle-a11y-checkbox-3" label={<span>Any action used within a menu toggle has an <code className="ws-code">aria-label</code>.</span>} description="This will differentiate each action when announced to users of assistive technologies when navigating through a page or a screen reader's rotor menu." />
  </ListItem>
</List>


## React customization

The following React props have been provided for more fine-tuned control over accessibility.

| Prop | Applied to | Reason | 
|---|---|---|
| `aria-label="[text that labels the menu toggle]"` | `MenuToggle` | Adds an accessible name to the menu toggle. Required when there is no text displayed in the menu toggle. |
| `icon={[custom icon]}` | `MenuToggle` | Adds an optional icon rendered inside the toggle, before the children content. Add `aria-hidden` to the icon to hide the decorative item from screen reader elements. |
| `aria-label="[text that labels the action]"` | `MenuToggleAction` | Adds an accessible name to the menu toggle action when the action is represented by an icon and no text. |
| `aria-label="[text that labels the checkbox]"` | `MenuToggleCheckbox` | Adds an accessible name to the checkbox item on the menu toggle when there is no associated visible label text. |
| `aria-invalid="true"` | `MenuToggle` | Indicates that the value of the menu toggle is invalid. Add it when `status="danger"`. The `status` prop only changes the styling and adds an icon. |
| `aria-autocomplete="list"` | Text input of a typeahead menu toggle, using the `inputProps` of `TextInputGroupMain` | Indicates that a list of options is displayed for the input. |



## HTML/CSS customization

The following HTML attributes and PatternFly classes can be used for more fine-tuned control over accessibility.

| Attribute or Class | Applied to | Reason |
| -- | -- | -- |
| `aria-expanded="true or false"` | `.pf-v6-c-menu-toggle`, `.pf-v6-c-menu-toggle__button` | Indicates that the menu toggle component is in the expanded or collapsed state. |
| `aria-label="[text that labels the menu toggle]"` | `.pf-v6-c-menu-toggle` | An accessible label for the menu toggle when there is no visible text within the toggle. Required when using a `pf-m-plain` with no text. |
| `aria-hidden="true"` | `.pf-v6-c-menu-toggle__toggle-icon` | Makes the decorative icon on the toggle hidden from screen reader users. **Required when the toggle contains only an icon** |
| `aria-invalid="true"` | `.pf-v6-c-menu-toggle.pf-m-danger` | Indicates that the value of the menu toggle is invalid. Add it when using `.pf-m-danger`. |
| `aria-autocomplete="list"` | Text input of a typeahead menu toggle | Indicates that a list of options is displayed for the input. | 