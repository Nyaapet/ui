/**
 * Compatibility aliases for official shadcn names backed by existing Nyaapet
 * primitives. The public Nyaapet root API remains unchanged.
 */
export {
  Dropdown as DropdownMenu,
  Menu as ContextMenu,
  Menu as Menubar,
  Menu as NavigationMenu,
} from "../overlays/floating.js";
export {
  AutoComplete as Combobox,
  Select as NativeSelect,
} from "../forms/Select.js";
export { Table as DataTable } from "../table/Table.js";
export { SplitPane as Resizable } from "../controls/Layout.js";
