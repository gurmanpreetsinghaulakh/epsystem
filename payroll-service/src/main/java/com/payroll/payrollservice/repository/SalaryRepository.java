package com.payroll.payrollservice.repository;

import com.payroll.payrollservice.model.Salary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SalaryRepository extends JpaRepository<Salary, Long> {

    // Custom method to fetch all salary slips for a specific employee
    List<Salary> findAllByEmployeeId(Long employeeId);

    // Custom method to find the most recent salary record
    Optional<Salary> findFirstByEmployeeIdOrderByPayPeriodEndDesc(Long employeeId);
}