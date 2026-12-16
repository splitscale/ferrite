'use client';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@splitscale/ferrite';

export function DropdownMenuDefault() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>Deployment</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>api-gateway v2.14.0</DropdownMenuLabel>
        <DropdownMenuItem>
          View logs
          <DropdownMenuShortcut>Ctrl+L</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>Restart</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem intent="danger">Roll back</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
