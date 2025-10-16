import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { QikApiService, InterpretScriptRequest, ExtractWidgetsRequest, EvaluateExpressionRequest } from './qik-api.service';
import { environment } from '../../environments/environment';

describe('QikApiService', () => {
  let service: QikApiService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.qikApiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [QikApiService]
    });
    service = TestBed.inject(QikApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('interpretScript', () => {
    it('should call interpret endpoint with correct payload', () => {
      const request: InterpretScriptRequest = {
        script: '@greeting => "Hello";',
        variables: {}
      };

      const mockResponse = {
        success: true,
        values: { '@greeting': 'Hello' },
        symbols: ['@greeting'],
        inputSymbols: [],
        errorMessage: null
      };

      service.interpretScript(request).subscribe(response => {
        expect(response.success).toBe(true);
        expect(response.values['@greeting']).toBe('Hello');
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(mockResponse);
    });

    it('should handle successful API response with variables', () => {
      const request: InterpretScriptRequest = {
        script: '[title="Name"] @name => "John"; @greeting => "Hello, " + @name;',
        variables: { '@name': 'Alice' }
      };

      const mockResponse = {
        success: true,
        values: { '@name': 'Alice', '@greeting': 'Hello, Alice' },
        symbols: ['@name', '@greeting'],
        inputSymbols: ['@name'],
        errorMessage: null
      };

      service.interpretScript(request).subscribe(response => {
        expect(response.success).toBe(true);
        expect(response.values['@greeting']).toBe('Hello, Alice');
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      req.flush(mockResponse);
    });

    it('should handle API error responses', () => {
      const request: InterpretScriptRequest = {
        script: 'invalid syntax',
        variables: {}
      };

      service.interpretScript(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Syntax error in script');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      req.flush(
        { errorMessage: 'Syntax error in script' },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should handle network errors', () => {
      const request: InterpretScriptRequest = {
        script: '@test => "value";',
        variables: {}
      };

      service.interpretScript(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain('Error Code: 0');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      req.error(new ProgressEvent('error'), { status: 0 });
    });
  });

  describe('extractWidgets', () => {
    it('should call widgets endpoint with correct payload', () => {
      const request: ExtractWidgetsRequest = {
        script: '[title="Name", type="text"] @name => "John";'
      };

      const mockResponse = {
        widgets: [
          {
            variableName: '@name',
            title: 'Name',
            type: 'text',
            defaultValue: 'John',
            required: false
          }
        ],
        success: true,
        errorMessage: null
      };

      service.extractWidgets(request).subscribe(response => {
        expect(response.success).toBe(true);
        expect(response.widgets.length).toBe(1);
        expect(response.widgets[0].title).toBe('Name');
      });

      const req = httpMock.expectOne(`${apiUrl}/widgets`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);
    });

    it('should handle multiple widgets', () => {
      const request: ExtractWidgetsRequest = {
        script: '[title="Name"] @name => ""; [title="Age", type="number"] @age => "25";'
      };

      const mockResponse = {
        widgets: [
          { variableName: '@name', title: 'Name', type: 'text', defaultValue: '', required: false },
          { variableName: '@age', title: 'Age', type: 'number', defaultValue: '25', required: false }
        ],
        success: true,
        errorMessage: null
      };

      service.extractWidgets(request).subscribe(response => {
        expect(response.widgets.length).toBe(2);
        expect(response.widgets[0].type).toBe('text');
        expect(response.widgets[1].type).toBe('number');
      });

      const req = httpMock.expectOne(`${apiUrl}/widgets`);
      req.flush(mockResponse);
    });

    it('should handle script with no widgets', () => {
      const request: ExtractWidgetsRequest = {
        script: '@result => "Hello World";'
      };

      const mockResponse = {
        widgets: [],
        success: true,
        errorMessage: null
      };

      service.extractWidgets(request).subscribe(response => {
        expect(response.widgets.length).toBe(0);
      });

      const req = httpMock.expectOne(`${apiUrl}/widgets`);
      req.flush(mockResponse);
    });
  });

  describe('evaluateExpression', () => {
    it('should call evaluate endpoint with correct payload', () => {
      const request: EvaluateExpressionRequest = {
        expression: '5 + 10',
        context: {}
      };

      const mockResponse = {
        result: '15',
        success: true,
        errorMessage: null
      };

      service.evaluateExpression(request).subscribe(response => {
        expect(response.result).toBe('15');
        expect(response.success).toBe(true);
      });

      const req = httpMock.expectOne(`${apiUrl}/evaluate`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);
    });

    it('should evaluate expressions with context', () => {
      const request: EvaluateExpressionRequest = {
        expression: '@x + @y',
        context: { '@x': '10', '@y': '20' }
      };

      const mockResponse = {
        result: '30',
        success: true,
        errorMessage: null
      };

      service.evaluateExpression(request).subscribe(response => {
        expect(response.result).toBe('30');
      });

      const req = httpMock.expectOne(`${apiUrl}/evaluate`);
      req.flush(mockResponse);
    });
  });

  describe('getFunctions', () => {
    it('should call functions endpoint', () => {
      const mockResponse = [
        {
          name: 'upper',
          description: 'Convert to uppercase',
          signature: 'upper(text: string): string',
          example: 'upper("hello")',
          category: 'String'
        }
      ];

      service.getFunctions().subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/functions`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should return array of functions', () => {
      const mockResponse = [
        { name: 'upper', description: 'Uppercase', signature: 'upper(text)', example: 'upper("hi")', category: 'String' },
        { name: 'lower', description: 'Lowercase', signature: 'lower(text)', example: 'lower("HI")', category: 'String' },
        { name: 'len', description: 'Length', signature: 'len(text)', example: 'len("hello")', category: 'String' }
      ];

      service.getFunctions().subscribe(response => {
        expect(response.length).toBe(3);
        expect(response[0].name).toBe('upper');
      });

      const req = httpMock.expectOne(`${apiUrl}/functions`);
      req.flush(mockResponse);
    });
  });

  describe('healthCheck', () => {
    it('should call health endpoint', () => {
      const mockResponse = {
        status: 'healthy',
        service: 'Qik API',
        version: '1.0.0'
      };

      service.healthCheck().subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/health`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should indicate healthy status', () => {
      const mockResponse = {
        status: 'healthy',
        service: 'Qik API',
        version: '1.0.0'
      };

      service.healthCheck().subscribe(response => {
        expect(response.status).toBe('healthy');
      });

      const req = httpMock.expectOne(`${apiUrl}/health`);
      req.flush(mockResponse);
    });
  });

  describe('error handling', () => {
    it('should format server error messages with custom errorMessage', () => {
      const request: InterpretScriptRequest = {
        script: 'bad script',
        variables: {}
      };

      service.interpretScript(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Custom error message from API');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      req.flush(
        { errorMessage: 'Custom error message from API' },
        { status: 500, statusText: 'Internal Server Error' }
      );
    });

    it('should handle generic HTTP errors with status code', () => {
      const request: InterpretScriptRequest = {
        script: '@test => "value";',
        variables: {}
      };

      service.interpretScript(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain('Error Code: 500');
          expect(error.message).toContain('Message:');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      req.flush({}, { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle client-side errors', () => {
      const request: InterpretScriptRequest = {
        script: '@test => "value";',
        variables: {}
      };

      service.interpretScript(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain('Error:');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/interpret`);
      req.error(new ErrorEvent('Network error', {
        message: 'Failed to connect'
      }));
    });
  });
});
