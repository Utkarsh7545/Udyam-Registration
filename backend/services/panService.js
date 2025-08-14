import { executeQuery } from '../config/database.js';

class PANService {
  // Validate PAN format and business rules
  async validatePAN(panNumber) {
    try {
      // Check if PAN already exists in our database
      const existingQuery = 'SELECT id FROM registrations WHERE pan_number = ?';
      const existingResult = await executeQuery(existingQuery, [panNumber]);

      if (!existingResult.success) {
        throw new Error('Database error during PAN validation');
      }

      if (existingResult.data.length > 0) {
        // Log validation attempt
        await this.logPANValidation(panNumber, 'INVALID', 'PAN already registered');
        
        return {
          success: false,
          message: 'This PAN is already registered. Please check your details.',
        };
      }

      // In real scenario, integrate with Income Tax Department API
      // For demo, we'll simulate validation
      const isValidPAN = await this.simulatePANValidation(panNumber);

      if (!isValidPAN.valid) {
        await this.logPANValidation(panNumber, 'INVALID', isValidPAN.message);
        return {
          success: false,
          message: isValidPAN.message,
        };
      }

      // Log successful validation
      await this.logPANValidation(panNumber, 'VALID', 'PAN validated successfully');

      return {
        success: true,
        message: 'PAN validated successfully',
        data: {
          panNumber,
          holderName: isValidPAN.holderName, // In real scenario, fetch from IT department
        },
      };
    } catch (error) {
      console.error('PAN validation error:', error);
      return {
        success: false,
        message: 'PAN validation service temporarily unavailable',
      };
    }
  }

  // Simulate PAN validation (replace with real API in production)
  async simulatePANValidation(panNumber) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // List of sample invalid PANs for testing
    const invalidPANs = ['AAAAA0000A', 'BBBBB1111B', 'CCCCC2222C'];
    
    if (invalidPANs.includes(panNumber)) {
      return {
        valid: false,
        message: 'PAN not found in Income Tax records',
      };
    }

    // For demo, all other properly formatted PANs are valid
    return {
      valid: true,
      holderName: 'Sample Name', // In real scenario, fetch actual name
      message: 'PAN is valid and active',
    };
  }

  // Log PAN validation attempts
  async logPANValidation(panNumber, status, message) {
    try {
      const query = `
        INSERT INTO pan_validations (pan_number, validation_status, validation_message)
        VALUES (?, ?, ?)
      `;
      
      await executeQuery(query, [panNumber, status, message]);
    } catch (error) {
      console.error('Error logging PAN validation:', error);
    }
  }

  // Get PAN validation history
  async getPANValidationHistory(panNumber) {
    try {
      const query = `
        SELECT validation_status, validation_message, validated_at
        FROM pan_validations
        WHERE pan_number = ?
        ORDER BY validated_at DESC
        LIMIT 10
      `;

      const result = await executeQuery(query, [panNumber]);
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching PAN validation history:', error);
      return [];
    }
  }
}

export default new PANService();
