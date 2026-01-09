package com.veritas.core;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

@RestController
@RequestMapping("/api/medical")
@CrossOrigin(origins = "*") // Allow frontend access
public class MedicalController {

    @Value("${brain.service.url}")
    private String brainServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/status")
    public String status() {
        return "Veritas Core is running. Connected to Brain at: " + brainServiceUrl;
    }

    @PostMapping(value = "/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> analyzeCase(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "age", defaultValue = "Unknown") String age, // <--- Must match Frontend
            @RequestParam(value = "symptoms", defaultValue = "None") String symptoms // <--- Must match Frontend
    ) {
        try {
            // Pack it up to send to Python
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", file.getResource());
            body.add("age", age); // <--- Forwarding to Python
            body.add("symptoms", symptoms); // <--- Forwarding to Python

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            // Send to Python Brain
            String response = restTemplate.postForObject(brainServiceUrl + "/analyze-scan", requestEntity,
                    String.class);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/translate")
    public ResponseEntity<String> translate(@RequestBody Map<String, Object> payload) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

            // Forward to Python
            String response = restTemplate.postForObject(brainServiceUrl + "/translate", request, String.class);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("{\"translated_text\": \"Java Relay Error: " + e.getMessage() + "\"}");
        }
    }

    @PostMapping("/chat")
    public ResponseEntity<String> chat(@RequestBody Map<String, String> payload) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Java simply forwards the JSON (message + context) to Python
            HttpEntity<Map<String, String>> request = new HttpEntity<>(payload, headers);
            String response = restTemplate.postForObject(brainServiceUrl + "/chat", request, String.class);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"reply\": \"Bridge Error\"}");
        }
    }
}