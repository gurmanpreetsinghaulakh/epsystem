package com.payroll.payrollservice.service;

import com.payroll.payrollservice.model.Salary;
import com.payroll.payrollservice.repository.SalaryRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class PayrollService {

    private final SalaryRepository salaryRepository;
    
    public PayrollService(SalaryRepository salaryRepository) {
        this.salaryRepository = salaryRepository;
    }

    /**
     * Automated Salary Calculation and Generation
     */
    public Salary generateSalary(Long employeeId, Double baseSalaryPerAnnum) {
        
        // 1. Define Pay Period (Monthly)
        LocalDate today = LocalDate.now();
        LocalDate payPeriodEnd = today.withDayOfMonth(today.lengthOfMonth());
        LocalDate payPeriodStart = today.withDayOfMonth(1);
        
        // 2. Calculate Monthly Gross Pay
        Double monthlyGrossPay = baseSalaryPerAnnum / 12.0;

        // 3. Calculate Deductions (Simple Example: 20% Tax)
        Double taxRate = 0.20;
        Double totalDeductions = monthlyGrossPay * taxRate;
        Double netPay = monthlyGrossPay - totalDeductions;

        // 4. Create and Save Salary Record
        Salary salary = new Salary();
        salary.setEmployeeId(employeeId);
        salary.setPayPeriodStart(payPeriodStart);
        salary.setPayPeriodEnd(payPeriodEnd);
        salary.setTotalEarnings(monthlyGrossPay);
        salary.setTotalDeductions(totalDeductions);
        salary.setNetPay(netPay);
        salary.setPaymentDate(today);
        salary.setPaymentStatus("PENDING"); 

        return salaryRepository.save(salary);
    }
    
    // View Salary History
    public List<Salary> getSalaryHistory(Long employeeId) {
        return salaryRepository.findAllByEmployeeId(employeeId);
    }

    // Mark Salary as Paid (HR/Admin Action)
    public Salary markAsPaid(Long salaryId) throws Exception {
        return salaryRepository.findById(salaryId)
                .map(salary -> {
                    salary.setPaymentStatus("PAID");
                    return salaryRepository.save(salary);
                })
                .orElseThrow(() -> new Exception("Salary record not found with ID: " + salaryId));
    }
}