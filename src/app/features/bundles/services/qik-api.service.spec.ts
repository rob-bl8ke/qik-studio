import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { QikApiService } from './qik-api.service';
import { Bundle } from '../../../shared/models/bundle.model';
import { GetWidgetsResponse, GenerateResponse } from '../../../shared/models/qik-api.model';
import { environment } from '../../../../environments/environment';

describe('QikApiService', () => {
  let service: QikApiService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.qikApi.baseUrl;

  const mockBundle: Bundle = {
    id: 'test-bundle-1',
    name: 'Test Bundle',
    version: 1,
    qikScript: 'QGNsYXNzTmFtZSA9PiAiVXNlciI7', // Base64: @className => "User";
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments: [
      {
        id: 'frag-1',
        name: 'Class Template',
        content: 'cHVibGljIGNsYXNzIEB7Y2xhc3NOYW1lfQ==' // Base64: public class @{className}
      },
      {
        id: 'frag-2',
        name: 'Interface Template',
        content: 'cHVibGljIGludGVyZmFjZSBJQHtjbGFzc05hbWV9' // Base64: public interface I@{className}
      }
    ],
    documents: [
      {
        id: 'doc-1',
        name: 'User Class',
        outputPath: 'models/User.cs',
        fragmentIds: ['frag-1']
      },
      {
        id: 'doc-2',
        name: 'User Interface',
        outputPath: 'interfaces/IUser.cs',
        fragmentIds: ['frag-2']
      }
    ],
    metadata: {
      createdAt: '2025-11-17T10:00:00.000Z',
      updatedAt: '2025-11-17T10:00:00.000Z'
    }
  };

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

  describe('getWidgets', () => {
    it('should call widgets endpoint with correct payload', () => {
      const scriptBase64 = 'QHZhcjEgPT4gIiI7';
      const mockResponse: GetWidgetsResponse = {
        success: true,
        widgets: [
          {
            variableName: '@var1',
            type: 'text',
            title: 'Variable 1'
          }
        ]
      };

      service.getWidgets(scriptBase64).subscribe(response => {
        expect(response.success).toBe(true);
        expect(response.widgets?.length).toBe(1);
        expect(response.widgets?.[0]['variableName']).toBe('@var1');
      });

      const req = httpMock.expectOne(`${baseUrl}/widgets?contentEncoding=base64`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ script: scriptBase64 });
      req.flush(mockResponse);
    });

    it('should handle successful response with no widgets', () => {
      const scriptBase64 = 'QHZhcjEgPT4gIiI7';
      const mockResponse: GetWidgetsResponse = {
        success: true,
        widgets: []
      };

      service.getWidgets(scriptBase64).subscribe(response => {
        expect(response.success).toBe(true);
        expect(response.widgets).toEqual([]);
      });

      const req = httpMock.expectOne(`${baseUrl}/widgets?contentEncoding=base64`);
      req.flush(mockResponse);
    });

    it('should handle API error response', () => {
      const scriptBase64 = 'invalid script';
      const mockErrorResponse: GetWidgetsResponse = {
        success: false,
        widgets: null,
        errorMessage: 'Script parsing error'
      };

      service.getWidgets(scriptBase64).subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toContain('Script parsing error');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/widgets?contentEncoding=base64`);
      req.flush(mockErrorResponse, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle network error', () => {
      const scriptBase64 = 'QHZhcjEgPT4gIiI7';

      service.getWidgets(scriptBase64).subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toContain('QikAPI');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/widgets?contentEncoding=base64`);
      req.error(new ProgressEvent('Network error'));
    });
  });

  describe('generateDocuments', () => {
    it('should call generate endpoint with correct payload structure', () => {
      const mockResponse: GenerateResponse = {
        success: true,
        documents: {
          'models/User.cs': 'cHVibGljIGNsYXNzIFVzZXI=', // Base64
          'interfaces/IUser.cs': 'cHVibGljIGludGVyZmFjZSBJVXNlcg==' // Base64
        }
      };

      service.generateDocuments(mockBundle).subscribe(response => {
        expect(response.success).toBe(true);
        expect(response.documents).toBeDefined();
        expect(Object.keys(response.documents!).length).toBe(2);
      });

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      expect(req.request.method).toBe('POST');
      
      const body = req.request.body;
      expect(body.script).toBe(mockBundle.qikScript);
      expect(body.placeholderPrefix).toBe('@{');
      expect(body.placeholderSuffix).toBe('}');
      
      req.flush(mockResponse);
    });

    it('should build fragments dictionary with fragment IDs as keys', () => {
      service.generateDocuments(mockBundle).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      const body = req.request.body;
      
      expect(body.fragments['frag-1']).toBe(mockBundle.fragments[0].content);
      expect(body.fragments['frag-2']).toBe(mockBundle.fragments[1].content);
      
      req.flush({ success: true, documents: {} });
    });

    it('should build documents dictionary with fragment references', () => {
      service.generateDocuments(mockBundle).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      const body = req.request.body;
      
      expect(body.documents['models/User.cs']).toBe('{frag-1}');
      expect(body.documents['interfaces/IUser.cs']).toBe('{frag-2}');
      
      req.flush({ success: true, documents: {} });
    });

    it('should include user inputs when provided', () => {
      const inputs = {
        '@className': 'Customer',
        '@namespace': 'MyApp.Models'
      };

      service.generateDocuments(mockBundle, inputs).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      const body = req.request.body;
      
      expect(body.inputs).toEqual(inputs);
      
      req.flush({ success: true, documents: {} });
    });

    it('should handle null inputs when not provided', () => {
      service.generateDocuments(mockBundle).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      const body = req.request.body;
      
      expect(body.inputs).toBeNull();
      
      req.flush({ success: true, documents: {} });
    });

    it('should concatenate multiple fragment IDs correctly', () => {
      const bundleWithMultipleFrags: Bundle = {
        ...mockBundle,
        documents: [
          {
            id: 'doc-1',
            name: 'Combined Document',
            outputPath: 'combined.md',
            fragmentIds: ['frag-1', 'frag-2']
          }
        ]
      };

      service.generateDocuments(bundleWithMultipleFrags).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      const body = req.request.body;
      
      expect(body.documents['combined.md']).toBe('{frag-1}{frag-2}');
      
      req.flush({ success: true, documents: {} });
    });

    it('should handle API error response', () => {
      const mockErrorResponse: GenerateResponse = {
        success: false,
        documents: null,
        errorMessage: 'Generation failed: Invalid template'
      };

      service.generateDocuments(mockBundle).subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toContain('Invalid template');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      req.flush(mockErrorResponse, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle network error', () => {
      service.generateDocuments(mockBundle).subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toContain('QikAPI');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      req.error(new ProgressEvent('Network error'));
    });

    it('should handle connection error with appropriate message', () => {
      service.generateDocuments(mockBundle).subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toContain('Unable to connect to QikAPI');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/generate?contentEncoding=base64`);
      req.flush(null, { status: 0, statusText: 'Unknown Error' });
    });
  });

  describe('error handling', () => {
    it('should extract error message from API response', () => {
      service.getWidgets('invalid').subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toBe('Custom API error message');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/widgets?contentEncoding=base64`);
      req.flush(
        { success: false, errorMessage: 'Custom API error message' },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should provide generic message for unknown errors', () => {
      service.getWidgets('test').subscribe(
        () => fail('Should have failed'),
        error => {
          expect(error.message).toContain('Server returned code 500');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/widgets?contentEncoding=base64`);
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
