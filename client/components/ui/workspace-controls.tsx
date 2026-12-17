"use client";
import { Select } from "@base-ui/react/select";
import { Menu } from "@base-ui/react/menu";
import { Dialog } from "@base-ui/react/dialog";
import { Check, ChevronDown, Ellipsis, X } from "lucide-react";
import type { ReactNode } from "react";
export function Picker({
  label,
  value,
  options,
  change,
  icon,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  change: (value: string) => void;
  icon?: ReactNode;
}) {
  return (
    <Select.Root
      items={options}
      value={value}
      onValueChange={(v) => {
        if (v !== null) change(v);
      }}
    >
      <Select.Trigger
        className="picker"
        aria-label={label}
        title={options[value]}
      >
        {icon}
        <span className="truncate">{options[value]}</span>
        <ChevronDown />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          className="floating"
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
        >
          <Select.Popup className="pop">
            <Select.List>
              {Object.entries(options).map(([id, name]) => (
                <Select.Item value={id} key={id}>
                  <Select.ItemText>{name}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
export function Actions({
  label,
  trigger,
  children,
}: {
  label: string;
  trigger?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        className={trigger ? "profile" : "tool"}
        aria-label={label}
        title={label}
      >
        {trigger ?? <Ellipsis />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="floating" sideOffset={5} align="end">
          <Menu.Popup className="pop">{children}</Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const Action = Menu.Item;
export function Drawer({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, set] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={set}>
      <Dialog.Trigger className="tool" title={label} aria-label={label}>
        {icon}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="veil" />
        <Dialog.Popup className="drawer">
          <Dialog.Title className="sr-only">{label}</Dialog.Title>
          <Dialog.Close
            className="tool absolute right-3 top-2 z-10"
            aria-label="Close panel"
            title="Close panel"
          >
            <X />
          </Dialog.Close>
          {children(() => set(false))}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
import { useState } from "react";
