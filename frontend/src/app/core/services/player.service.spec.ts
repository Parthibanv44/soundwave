import { TestBed } from '@angular/core/testing';
import { PlayerService } from './player.service';
import { Song } from '../models/models';

describe('PlayerService', () => {
  let service: PlayerService;

  const mockSong: Song = {
    id: 1, title: 'Test Song', durationSecs: 240, playCount: 100, liked: false,
    artist: { id: 1, name: 'Test Artist', verified: true },
    coverUrl: 'https://example.com/cover.jpg', genre: 'Pop'
  };

  const mockSong2: Song = {
    id: 2, title: 'Second Song', durationSecs: 180, playCount: 50, liked: false,
    artist: { id: 1, name: 'Test Artist', verified: true },
    genre: 'Pop'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [PlayerService] });
    service = TestBed.inject(PlayerService);
  });

  it('should be created', () => expect(service).toBeTruthy());

  it('should start in stopped state', () => {
    expect(service.state()).toBe('stopped');
    expect(service.currentSong()).toBeNull();
  });

  it('should set currentSong when playSong is called', () => {
    service.playSong(mockSong);
    expect(service.currentSong()).toEqual(mockSong);
  });

  it('should set queue when provided', () => {
    service.playSong(mockSong, [mockSong, mockSong2]);
    expect(service.queue().length).toBe(2);
  });

  it('should add song to queue', () => {
    service.addToQueue(mockSong);
    expect(service.queue().length).toBe(1);
    service.addToQueue(mockSong2);
    expect(service.queue().length).toBe(2);
  });

  it('should toggle shuffle state', () => {
    expect(service.isShuffled()).toBeFalse();
    service.toggleShuffle();
    expect(service.isShuffled()).toBeTrue();
    service.toggleShuffle();
    expect(service.isShuffled()).toBeFalse();
  });

  it('should toggle repeat state', () => {
    expect(service.isRepeating()).toBeFalse();
    service.toggleRepeat();
    expect(service.isRepeating()).toBeTrue();
  });

  it('should clamp volume between 0 and 1', () => {
    service.setVolume(1.5);
    expect(service.volume()).toBe(1);
    service.setVolume(-0.5);
    expect(service.volume()).toBe(0);
    service.setVolume(0.7);
    expect(service.volume()).toBe(0.7);
  });

  it('should calculate progress percent correctly', () => {
    expect(service.progressPercent()).toBe(0);
  });
});
