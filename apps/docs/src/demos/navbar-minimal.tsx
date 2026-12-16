'use client';

import { Button, Navbar, NavbarGroup, NavbarHeading } from '@splitscale/ferrite';

export function NavbarMinimal() {
  return (
    <Navbar className="w-[36rem]">
      <NavbarHeading>Deployments</NavbarHeading>
      <NavbarGroup align="right">
        <Button intent="primary" size="sm">New deployment</Button>
      </NavbarGroup>
    </Navbar>
  );
}
