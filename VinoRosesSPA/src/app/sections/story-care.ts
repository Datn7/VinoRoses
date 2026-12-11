import { Component, inject } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-story-care',
  imports: [RevealDirective],
  template: `
    @let s = i18n.t().story;
    @let c = i18n.t().care;
    <section class="section" id="story">
      <div class="container story">
        <div class="story__art" appReveal>
          <img src="images/photos/story.webp" [alt]="s.imgAlt" width="880" height="1100" loading="lazy" />
        </div>
        <div class="story__copy" appReveal>
          <p class="eyebrow">{{ s.eyebrow }}</p>
          <h2>{{ s.titleA }} <em>{{ s.titleEm }}</em>{{ s.titleB }}</h2>
          <p>{{ s.p1 }}</p>
          <p>{{ s.p2 }}</p>
          <ul class="story__stats">
            @for (stat of s.stats; track $index) {
              <li><strong>{{ stat.value }}</strong><span>{{ stat.label }}</span></li>
            }
          </ul>
        </div>
      </div>
    </section>

    <section class="section section--cream" id="care">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">{{ c.eyebrow }}</p>
          <h2>{{ c.titleA }} <em>{{ c.titleEm }}</em></h2>
          <p class="lead">{{ c.lead }}</p>
        </header>
        <ol class="care">
          @for (step of c.steps; track $index; let i = $index) {
            <li class="care__step" appReveal>
              <span class="care__num">0{{ i + 1 }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class StoryCare {
  protected readonly i18n = inject(I18nService);
}
