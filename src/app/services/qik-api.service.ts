import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

// API Request/Response interfaces
export interface InterpretScriptRequest {
  script: string;
  variables?: { [key: string]: string };
}

export interface InterpretScriptResponse {
  values: { [key: string]: string };
  symbols: string[];
  inputSymbols: string[];
  success: boolean;
  errorMessage: string | null;
}

export interface ExtractWidgetsRequest {
  script: string;
}

export interface WidgetMetadata {
  variableName: string;
  title: string;
  type: string;
  defaultValue: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

export interface ExtractWidgetsResponse {
  widgets: WidgetMetadata[];
  success: boolean;
  errorMessage: string | null;
}

export interface EvaluateExpressionRequest {
  expression: string;
  context?: { [key: string]: string };
}

export interface EvaluateExpressionResponse {
  result: string;
  success: boolean;
  errorMessage: string | null;
}

export interface QikFunction {
  name: string;
  description: string;
  signature: string;
  example: string;
  category: string;
}

export interface HealthCheckResponse {
  status: string;
  service: string;
  version: string;
}

@Injectable({
  providedIn: 'root'
})
export class QikApiService {
  private readonly apiUrl: string;
  private readonly headers: HttpHeaders;

  constructor(private http: HttpClient) {
    this.apiUrl = environment.qikApiUrl || 'https://localhost:5001/api/qik';
    this.headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  /**
   * Interprets a complete Qik script and returns all variable values
   */
  interpretScript(request: InterpretScriptRequest): Observable<InterpretScriptResponse> {
    return this.http.post<InterpretScriptResponse>(
      `${this.apiUrl}/interpret`,
      request,
      { headers: this.headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Extracts UI widget metadata from a Qik script for dynamic form generation
   */
  extractWidgets(request: ExtractWidgetsRequest): Observable<ExtractWidgetsResponse> {
    return this.http.post<ExtractWidgetsResponse>(
      `${this.apiUrl}/widgets`,
      request,
      { headers: this.headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Evaluates a single expression with optional context variables
   */
  evaluateExpression(request: EvaluateExpressionRequest): Observable<EvaluateExpressionResponse> {
    return this.http.post<EvaluateExpressionResponse>(
      `${this.apiUrl}/evaluate`,
      request,
      { headers: this.headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Returns documentation for all available Qik functions
   */
  getFunctions(): Observable<QikFunction[]> {
    return this.http.get<QikFunction[]>(
      `${this.apiUrl}/functions`,
      { headers: this.headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Returns the health status of the API
   */
  healthCheck(): Observable<HealthCheckResponse> {
    return this.http.get<HealthCheckResponse>(
      `${this.apiUrl}/health`,
      { headers: this.headers }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred while communicating with the Qik API';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      
      // If the server returned an error message, use it
      if (error.error && error.error.errorMessage) {
        errorMessage = error.error.errorMessage;
      }
    }
    
    console.error('Qik API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
