package com.payroll.payrollservice.controller;

import com.payroll.payrollservice.model.Salary;
import com.payroll.payrollservice.service.PayrollService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payroll")
public class PayrollController {

    private final PayrollService payrollService;

    public PayrollController(PayrollService payrollService) {
        this.payrollService = payrollService;
    }

    // 1. Generate Salary (HR/Admin Action)
    @PostMapping("/generate/{employeeId}/{baseSalary}")
    public ResponseEntity<Salary> generatePayroll(
            @PathVariable Long employeeId, 
            @PathVariable Double baseSalary) {
        
        Salary newSalary = payrollService.generateSalary(employeeId, baseSalary);
        return ResponseEntity.ok(newSalary);
    }

    // 2. View Salary History (Employee or HR/Admin)
    @GetMapping("/history/{employeeId}")
    public ResponseEntity<List<Salary>> getSalaryHistory(@PathVariable Long employeeId) {
        List<Salary> history = payrollService.getSalaryHistory(employeeId);
        return ResponseEntity.ok(history);
    }

    // 3. Mark Salary as Paid (HR/Admin Action)
    @PutMapping("/pay/{salaryId}")
    public ResponseEntity<?> markAsPaid(@PathVariable Long salaryId) {
        try {
            Salary paidSalary = payrollService.markAsPaid(salaryId);
            return ResponseEntity.ok(paidSalary);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}