import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-share-modal',
  standalone: true,
  imports: [],
  templateUrl: './share-modal.component.html',
})
export class ShareModalComponent {
  @Input() visible = false;
  @Input() imageUrl = '';
  @Output() closeModal = new EventEmitter<void>();
  @Output() copyImage = new EventEmitter<void>();
  @Output() download = new EventEmitter<void>();

  onClose(): void {
    this.closeModal.emit();
  }
  onCopy(): void {
    this.copyImage.emit();
  }
  onDownload(): void {
    this.download.emit();
  }
  onOverlayClick(): void {
    this.closeModal.emit();
  }
}
