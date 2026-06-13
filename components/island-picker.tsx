"use client"

import { useMemo, useState } from "react"
import { Check, ChevronsUpDown, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ISLANDS, ATOLL_NAMES, ATOLL_ALIASES, type Island } from "@/lib/islands"
import { cn } from "@/lib/utils"

export function IslandPicker({
  value,
  onChange,
}: {
  value: number
  onChange: (id: number) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = ISLANDS.find((i) => i.id === value)

  const grouped = useMemo(() => {
    const map = new Map<string, Island[]>()
    for (const island of ISLANDS) {
      const arr = map.get(island.atoll) ?? []
      arr.push(island)
      map.set(island.atoll, arr)
    }
    return Array.from(map.entries())
  }, [])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            aria-label="Select your island"
            className="h-12 w-full justify-between rounded-full border-border bg-card px-5 text-left font-sans text-base shadow-sm"
          />
        }
      >
        <span className="flex items-center gap-2 truncate">
          <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {selected ? (
            <span className="truncate">
              <span className="font-medium">{selected.name}</span>
              <span className="text-muted-foreground"> · {selected.atoll}</span>
            </span>
          ) : (
            "Select island"
          )}
        </span>
        <ChevronsUpDown className="size-4 shrink-0 opacity-50" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent className="w-(--anchor-width) p-0" align="start">
        <Command
          filter={(itemValue, search) =>
            itemValue.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
          }
        >
          <CommandInput placeholder="Search island or atoll..." />
          <CommandList>
            <CommandEmpty>No island found.</CommandEmpty>
            {grouped.map(([atoll, islands]) => (
              <CommandGroup
                key={atoll}
                heading={`${ATOLL_NAMES[atoll] ?? atoll} (${atoll})`}
              >
                {islands.map((island) => (
                  <CommandItem
                    key={island.id}
                    value={`${island.name} ${island.atoll} ${ATOLL_NAMES[island.atoll] ?? ""} ${ATOLL_ALIASES[island.atoll] ?? ""}`}
                    onSelect={() => {
                      onChange(island.id)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 size-4",
                        value === island.id ? "opacity-100 text-primary" : "opacity-0",
                      )}
                    />
                    {island.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
