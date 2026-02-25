import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
    selector: 'spr-audio-progress-button',
    templateUrl: './audio-progress-button.component.html',
    styleUrls: ['./audio-progress-button.component.less'],
    standalone: true,
    imports: [NzIconModule, NzButtonModule],
})
export class AudioProgressButtonComponent implements OnDestroy, OnChanges {
    @Input() src!: string;

    private audio!: HTMLAudioElement;
    isPlaying = false;
    private intervalId?: number;

    radius = 23;
    circumference = 2 * Math.PI * this.radius;
    dashArray = this.circumference;
    dashOffset = this.circumference;

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['src'] && this.src) {
            this.resetAudio();
        }
    }

    ngOnDestroy() {
        this.clearInterval();
        this.audio.pause();
    }

    togglePlay() {
        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
            this.clearInterval();
        } else {
            this.audio.play();
            this.isPlaying = true;
            this.startProgressTracking();
        }
    }

    startProgressTracking() {
        this.clearInterval();
        this.intervalId = window.setInterval(() => {
            if (this.audio.duration) {
                const progress = this.audio.currentTime / this.audio.duration;
                this.dashOffset = this.circumference * (1 - progress);
            }
            if (this.audio.ended) {
                this.isPlaying = false;
                this.dashOffset = this.circumference;
                this.clearInterval();
            }
        }, 100);
    }

    clearInterval() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = undefined;
        }
    }
    
    private resetAudio() {
        this.clearInterval();
        if (this.audio) {
            this.audio.pause();
        }
        this.audio = new Audio(this.src);
        this.dashOffset = this.circumference;
        this.isPlaying = false;
    }
}
