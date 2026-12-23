import {createSessionEvents} from '../sessionEvents';

describe('sessionEvents', () => {
  it('notifies all subscribed listeners and supports unsubscribe', () => {
    const events = createSessionEvents();
    const first = jest.fn();
    const second = jest.fn();

    const unsubFirst = events.subscribe(first);
    events.subscribe(second);

    events.notifyUnauthorized();
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);

    unsubFirst();
    events.notifyUnauthorized();
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(2);
  });
});
