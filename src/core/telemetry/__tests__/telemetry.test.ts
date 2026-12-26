import {createConsoleLogger} from '@core/logger/logger';
import {createConsoleTelemetry, createNoopTelemetry} from '../defaultTelemetry';

describe('telemetry adapters', () => {
  it('records crash, analytics, and breadcrumb events in a bounded ring buffer', () => {
    const logger = createConsoleLogger(false);
    const {crashReporter, analytics, buffer} = createConsoleTelemetry(logger, {
      enabled: false,
      maxBufferSize: 3,
    });

    analytics.screen('Home');
    analytics.track('item.created', {category: 'Work'});
    crashReporter.addBreadcrumb?.('http', 'GET /items');
    crashReporter.captureException(new Error('Boom'), {phase: 'test'});

    const events = buffer.getRecentEvents();
    expect(events).toHaveLength(3);
    expect(events[0].kind).toBe('crash');
    expect(events[0].name).toBe('Boom');
    expect(events[1].kind).toBe('breadcrumb');
    expect(events[2].name).toBe('item.created');

    buffer.clearEvents();
    expect(buffer.getRecentEvents()).toEqual([]);
  });

  it('provides a silent noop telemetry client', () => {
    const {crashReporter, analytics, buffer} = createNoopTelemetry();
    crashReporter.captureException(new Error('noop'));
    crashReporter.captureMessage?.('msg', 'warning');
    crashReporter.setUser({id: 'u1'});
    analytics.identify('u1');
    analytics.screen('Welcome');
    analytics.track('test');
    analytics.reset();
    expect(buffer.getRecentEvents()).toEqual([]);
  });
});
