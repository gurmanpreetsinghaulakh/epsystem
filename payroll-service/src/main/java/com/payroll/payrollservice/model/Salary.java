package com.payroll.payrollservice.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "salaries")
@Data
public class Salary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Links back to the employee in the employee-service
    @Column(nullable = false)
    private Long employeeId; 

    @Column(nullable = false)
    private LocalDate payPeriodStart;

    @Column(nullable = false)
    private LocalDate payPeriodEnd;

    // Calculation details
    private Double totalEarnings;
    private Double totalDeductions;

    @Column(nullable = false)
    private Double netPay; // The final amount paid

    private LocalDate paymentDate;
    private String paymentStatus; 
}