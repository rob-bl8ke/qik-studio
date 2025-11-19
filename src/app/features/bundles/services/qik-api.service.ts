import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import {
  GetWidgetsRequest,
  GetWidgetsResponse,
  GenerateRequest,
  GenerateResponse
} from '../../../shared/models/qik-api.model';
import { Bundle } from '../../../shared/models/bundle.model';

/**
 * Service for interacting with the QikAPI
 */
@Injectable({
  providedIn: 'root'
})
export class QikApiService {
  private readonly baseUrl = environment.qikApi.baseUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get UI widgets from a Qik script
   * @param scriptBase64 Base64-encoded Qik script
   * @returns Observable of GetWidgetsResponse
   */
  getWidgets(scriptBase64: string): Observable<GetWidgetsResponse> {
    const request: GetWidgetsRequest = {
      script: scriptBase64
    };

    return this.http.post<GetWidgetsResponse>(`${this.baseUrl}/widgets?contentEncoding=base64`, request)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Generate documents using a bundle
   * @param bundle The bundle containing script, fragments, and documents
   * @param inputs User input values for script variables
   * @returns Observable of GenerateResponse
   */
  generateDocuments(bundle: Bundle, inputs?: Record<string, string>): Observable<GenerateResponse> {
    const request = this.buildGenerateRequest(bundle, inputs);

    return this.http.post<GenerateResponse>(`${this.baseUrl}/generate?contentEncoding=base64`, request)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Build GenerateRequest from a Bundle
   * @param bundle The bundle to convert
   * @param inputs Optional user inputs
   * @returns GenerateRequest ready for API call
   */
  private buildGenerateRequest(bundle: Bundle, inputs?: Record<string, string>): GenerateRequest {
    // Build fragments dictionary using fragment IDs as keys
    const fragments: Record<string, string> = {};
    bundle.fragments.forEach(fragment => {
      fragments[fragment.id] = fragment.content; // Already Base64-encoded
    });

    // Build documents dictionary
    const documents: Record<string, string> = {};
    bundle.documents.forEach(doc => {
      // Concatenate fragment references: {fragId1}{fragId2}...
      const fragmentRefs = doc.fragmentIds.map(id => `{${id}}`).join('');
      documents[doc.outputPath] = fragmentRefs;
    });

    return {
      script: bundle.qikScript, // Already Base64-encoded
      fragments,
      documents,
      inputs: inputs || null,
      placeholderPrefix: bundle.placeholderPrefix || null,
      placeholderSuffix: bundle.placeholderSuffix || null
    };
  }

  /**
   * Handle HTTP errors
   * @param error The HTTP error
   * @returns Observable that throws error
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred while calling QikAPI';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.error?.errorMessage) {
        errorMessage = error.error.errorMessage;
      } else if (error.status === 0) {
        errorMessage = 'Unable to connect to QikAPI. Please ensure the API is running.';
      } else {
        errorMessage = `Server returned code ${error.status}: ${error.message}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}
