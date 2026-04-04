import { type ElementType } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";

interface DropdownItem {
  label: string;
  icon: ElementType;
  onClick?: () => void;
  isDestructive?: boolean;
  hasSeparatorAbove?: boolean;
  isActive?: boolean;
}

interface ActionDropdownProps {
  triggerText?: string;
  triggerIcon: ElementType;
  items: DropdownItem[];
  isIconOnly?: boolean;
}

export function ActionDropdown({
  triggerText,
  triggerIcon: TriggerIcon,
  items,
  isIconOnly,
}: ActionDropdownProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={isIconOnly ? "icon" : "sm"}
          className="cursor-pointer text-slate-600 h-8 font-medium hover:bg-slate-100 active:scale-95 transition-all"
        >
          <TriggerIcon
            size={isIconOnly ? 16 : 15}
            className={isIconOnly ? "" : "mr-2 text-slate-400"}
          />
          {!isIconOnly && triggerText}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 p-2 rounded-xl animate-in fade-in-80 zoom-in-95 duration-200"
      >
        {items.map((item) => (
          <div key={item.label}>
            {item.hasSeparatorAbove && (
              <DropdownMenuSeparator className="my-1 bg-slate-100" />
            )}
            <DropdownMenuItem
              onClick={item.onClick}
              className={`cursor-pointer flex justify-between items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${item.isDestructive ? "focus:bg-red-50 text-red-600" : "focus:bg-purple-50 focus:text-purple-700"}`}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  size={15}
                  className={
                    item.isDestructive ? "text-red-500" : "text-slate-400"
                  }
                />
                {item.label}
              </div>
              {item.isActive && <Check size={14} className="text-purple-600" />}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
