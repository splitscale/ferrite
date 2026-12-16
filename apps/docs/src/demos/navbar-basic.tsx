'use client';

import { Bell, Search } from 'lucide-react';

import { Button, Navbar, NavbarGroup, NavbarHeading, NavbarSeparator } from '@splitscale/ferrite';

export function NavbarBasic() {
  return (
    <Navbar className="w-[36rem]">
      <NavbarGroup>
        <NavbarHeading>Ferrite Ops</NavbarHeading>
        <NavbarSeparator />
        <Button variant="ghost" size="sm">Pipelines</Button>
        <Button variant="ghost" size="sm">Datasets</Button>
      </NavbarGroup>
      <NavbarGroup align="right">
        <Button variant="ghost" size="icon-sm" aria-label="Search"><Search /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell /></Button>
      </NavbarGroup>
    </Navbar>
  );
}
