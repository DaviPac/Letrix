import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuessCharComponent } from './guess-char.component';

describe('GuessCharComponent', () => {
  let component: GuessCharComponent;
  let fixture: ComponentFixture<GuessCharComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuessCharComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GuessCharComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
