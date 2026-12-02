import type { PipeTransform } from '@angular/core';
import { Pipe, inject } from '@angular/core';

import { LanguageService } from '../services/language.service';

@Pipe({ name: 'translate', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(value: string, params: Record<string, string | number> = {}): string {
    return this.language.translate(value, params);
  }
}
