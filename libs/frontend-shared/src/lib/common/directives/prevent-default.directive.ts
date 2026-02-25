import { Directive, HostListener } from '@angular/core';

@Directive({ selector: '[sprPreventDefault]', standalone: true })
export class SprPreventDefaultDirective {
    @HostListener("click", ["$event"])
    public onClick(event?: Event): void {
        event?.stopPropagation();
        event?.preventDefault();
    }
}