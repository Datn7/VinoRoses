import { Component } from '@angular/core';
import { CARE_STEPS } from '../data/catalog';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-story-care',
  imports: [RevealDirective],
  template: `
    <section class="section" id="story">
      <div class="container story">
        <div class="story__art" appReveal>
          <img src="images/photos/story.webp" alt="Deep red roses with baby's breath" width="880" height="1100" loading="lazy" />
        </div>
        <div class="story__copy" appReveal>
          <p class="eyebrow">Our story</p>
          <h2>Why only <em>red</em>?</h2>
          <p>
            Because the red rose is the one flower that never needs explaining. It has said
            <em>I love you</em> for centuries, in every language.
          </p>
          <p>
            By focusing on a single flower, we can buy better. We select large-headed, deep-velvet
            varieties with strong, straight stems, condition them in our cold room, and hand-tie each
            bouquet only when your order comes in.
          </p>
          <ul class="story__stats">
            <li><strong>1</strong><span>flower</span></li>
            <li><strong>1</strong><span>colour</span></li>
            <li><strong>100%</strong><span>devotion</span></li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section section--cream" id="care">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">Care guide</p>
          <h2>Make your roses <em>last</em></h2>
          <p class="lead">Five simple steps for 7–10 days of beauty.</p>
        </header>
        <ol class="care">
          @for (step of steps; track step.title; let i = $index) {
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
  protected readonly steps = CARE_STEPS;
}
